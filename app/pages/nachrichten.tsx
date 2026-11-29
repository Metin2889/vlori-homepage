import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Send, ArrowLeft, MessageSquare, ShieldCheck } from "lucide-react";
import { getConversations } from "../endpoints/messages/conversations_GET.schema";
import { getThread } from "../endpoints/messages/thread_GET.schema";
import { postMessage } from "../endpoints/messages/send_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { Button } from "../components/Button";
import { Textarea } from "../components/Textarea";
import { Skeleton } from "../components/Skeleton";
import { ReportButton } from "../components/ReportButton";
import styles from "./nachrichten.module.css";

export default function MessagesPage() {
  const [params, setParams] = useSearchParams();
  const partnerId = params.get("mit") ? Number(params.get("mit")) : null;
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const convs = useQuery({ queryKey: ["messages", "conversations"], queryFn: () => getConversations() });
  const thread = useQuery({
    queryKey: ["messages", "thread", partnerId],
    queryFn: () => getThread({ with: partnerId! }),
    enabled: !!partnerId,
  });

  useEffect(() => {
    if (thread.data) {
      qc.invalidateQueries({ queryKey: ["me", "summary"] });
      qc.invalidateQueries({ queryKey: ["messages", "conversations"] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread.data?.messages.length, partnerId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [thread.data?.messages.length]);

  const send = useMutation({
    mutationFn: () => postMessage({ recipientId: partnerId!, body: text }),
    onSuccess: () => {
      setText("");
      qc.invalidateQueries({ queryKey: ["messages"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const open = (id: number) => setParams({ mit: String(id) });
  const list = convs.data?.conversations ?? [];
  const partner = thread.data?.partner;

  return (
    <>
      <Helmet>
        <title>Nachrichten – vlori</title>
      </Helmet>
      <div className={styles.wrap}>
        <div className={`${styles.box} ${partnerId ? styles.threadOpen : ""}`}>
          <aside className={styles.list} aria-label="Unterhaltungen">
            <h1 className={styles.h1}>Nachrichten</h1>
            {convs.isFetching && !convs.data ? (
              <div className={styles.pad}>
                <Skeleton className={styles.sk} />
                <Skeleton className={styles.sk} />
              </div>
            ) : list.length === 0 && !partnerId ? (
              <p className={styles.empty}>
                Noch keine Unterhaltungen. Kontaktieren Sie Berater oder Unternehmen direkt über deren Profil.
              </p>
            ) : (
              <ul className={styles.convs}>
                {list.map((c) => (
                  <li key={c.partner.id}>
                    <button
                      type="button"
                      className={`${styles.conv} ${c.partner.id === partnerId ? styles.active : ""}`}
                      onClick={() => open(c.partner.id)}
                    >
                      <span className={styles.avatar}>{sapCatalog.initials(c.partner.name)}</span>
                      <span className={styles.convMain}>
                        <span className={styles.convTop}>
                          <strong>{c.partner.name}</strong>
                          <span className={styles.time}>{sapCatalog.timeAgo(c.lastAt)}</span>
                        </span>
                        <span className={styles.convSub}>{c.partner.subtitle}</span>
                        <span className={`${styles.preview} ${c.unread ? styles.unread : ""}`}>
                          {c.lastFromMe ? "Sie: " : ""}
                          {c.lastMessage}
                        </span>
                      </span>
                      {c.unread > 0 && <span className={styles.badge}>{c.unread}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          <section className={styles.thread} aria-label="Unterhaltung">
            {!partnerId ? (
              <div className={styles.placeholder}>
                <MessageSquare size={32} />
                <p>Wählen Sie eine Unterhaltung aus.</p>
              </div>
            ) : thread.error ? (
              <div className={styles.placeholder}>
                <p>{thread.error.message}</p>
              </div>
            ) : (
              <>
                <header className={styles.threadHead}>
                  <button type="button" className={styles.back} onClick={() => setParams({})} aria-label="Zurück zur Liste">
                    <ArrowLeft size={18} />
                  </button>
                  {partner ? (
                    <>
                      <span className={styles.avatar}>{sapCatalog.initials(partner.name)}</span>
                      <div className={styles.threadWho}>
                        <Link to={partner.link} className={styles.threadName}>
                          {partner.name}
                        </Link>
                        <span className={styles.convSub}>{partner.subtitle}</span>
                      </div>
                      <ReportButton targetType="nachricht" targetId={partner.id} />
                    </>
                  ) : (
                    <Skeleton className={styles.skHead} />
                  )}
                </header>
                <div className={styles.messages}>
                  {thread.data?.messages.length === 0 && (
                    <p className={styles.hint}>
                      <ShieldCheck size={15} /> Starten Sie die Unterhaltung. Bitte teilen Sie keine sensiblen Daten
                      wie Bankverbindungen über Nachrichten.
                    </p>
                  )}
                  {thread.data?.messages.map((m) => (
                    <div key={m.id} className={`${styles.msg} ${m.fromMe ? styles.mine : ""}`}>
                      <p>{m.body}</p>
                      <span className={styles.msgTime}>
                        {new Date(m.createdAt).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}
                        {m.fromMe && (m.isRead ? " · gelesen" : "")}
                      </span>
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>
                <form
                  className={styles.composer}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (text.trim()) send.mutate();
                  }}
                >
                  <Textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (text.trim()) send.mutate();
                      }
                    }}
                    placeholder="Nachricht schreiben … (Enter zum Senden, Umschalt+Enter für neue Zeile)"
                    rows={2}
                    disableResize
                    aria-label="Nachricht"
                  />
                  <Button type="submit" disabled={!text.trim() || send.isPending} aria-label="Senden">
                    <Send size={16} />
                  </Button>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}