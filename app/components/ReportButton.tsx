import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Flag } from "lucide-react";
import { postReportCreate, InputType } from "../endpoints/reports/create_POST.schema";
import { useAuth } from "../helpers/useAuth";
import { Button } from "./Button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";
import { RadioGroup, RadioGroupItem } from "./RadioGroup";
import { Textarea } from "./Textarea";
import styles from "./ReportButton.module.css";

const REASONS = [
  "Spam oder Werbung",
  "Falsche oder irreführende Angaben",
  "Unseriöses Angebot / Betrugsverdacht",
  "Beleidigung oder unangemessener Inhalt",
  "Verstoß gegen Datenschutz",
  "Sonstiges",
];

type Props = { targetType: InputType["targetType"]; targetId: number; label?: string; className?: string };

export const ReportButton = ({ targetType, targetId, label = "Melden", className }: Props) => {
  const { authState } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const m = useMutation({
    mutationFn: () => postReportCreate({ targetType, targetId, reason, details }),
    onSuccess: () => {
      toast.success("Danke! Unser Moderationsteam prüft die Meldung.");
      setOpen(false);
      setDetails("");
    },
    onError: (e) => toast.error(e.message),
  });
  if (authState.type !== "authenticated") return null;
  return (
    <>
      <Button variant="ghost" size="sm" className={`${styles.btn} ${className ?? ""}`} onClick={() => setOpen(true)}>
        <Flag size={14} /> {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Inhalt melden</DialogTitle>
            <DialogDescription>
              Meldungen werden vertraulich behandelt und gemäß unseren Community-Regeln geprüft.
            </DialogDescription>
          </DialogHeader>
          <RadioGroup value={reason} onValueChange={setReason} className={styles.reasons}>
            {REASONS.map((r) => (
              <label key={r} className={styles.reason}>
                <RadioGroupItem value={r} /> {r}
              </label>
            ))}
          </RadioGroup>
          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Optional: weitere Details"
            rows={3}
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
            <Button variant="destructive" onClick={() => m.mutate()} disabled={m.isPending}>
              Meldung senden
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};