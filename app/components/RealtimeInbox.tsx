import React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../helpers/useAuth";
import { channels } from "../helpers/realtimeChannels";
import { FlootRealtimeProvider, useRealtimeChannel, useRealtimeReconnect } from "./FlootRealtimeProvider";

type InboxMsg = { type: "message"; partnerId: number };

const InboxListener = ({ userId }: { userId: number }) => {
  const qc = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["messages"] });
    qc.invalidateQueries({ queryKey: ["me", "summary"] });
  };
  useRealtimeChannel(channels.inbox(userId), (msg: InboxMsg) => {
    refresh();
    if (msg?.type === "message" && !location.pathname.startsWith("/nachrichten")) {
      toast("Neue Nachricht", {
        description: "Sie haben eine neue Nachricht erhalten.",
        action: { label: "Öffnen", onClick: () => navigate(`/nachrichten?mit=${msg.partnerId}`) },
      });
    }
  });
  useRealtimeReconnect(refresh);
  return null;
};

// Connects realtime only for logged-in members (private inbox channel).
export const RealtimeInbox = ({ children }: { children: React.ReactNode }) => {
  const { authState } = useAuth();
  if (authState.type !== "authenticated") return <>{children}</>;
  return (
    <FlootRealtimeProvider key={authState.user.id}>
      <InboxListener userId={authState.user.id} />
      {children}
    </FlootRealtimeProvider>
  );
};