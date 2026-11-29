import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PenSquare } from "lucide-react";
import { postPostCreate, InputType } from "../endpoints/posts/create_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { Button } from "./Button";
import { Input } from "./Input";
import { Textarea } from "./Textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./Dialog";
import styles from "./NewPostDialog.module.css";

const TYPES = ["diskussion", "frage", "best_practice", "erfahrungsbericht", "blog", "kooperation"] as const;

export const NewPostDialog = ({ defaultModule, className }: { defaultModule?: string; className?: string }) => {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<InputType["type"]>("diskussion");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [module, setModule] = useState(defaultModule ?? "__none");
  const [tags, setTags] = useState("");
  const navigate = useNavigate();
  const qc = useQueryClient();

  const m = useMutation({
    mutationFn: () =>
      postPostCreate({
        type,
        title,
        body,
        module: module === "__none" ? null : module,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 6),
      }),
    onSuccess: (r) => {
      toast.success("Beitrag veröffentlicht");
      qc.invalidateQueries({ queryKey: ["posts"] });
      setOpen(false);
      setTitle("");
      setBody("");
      setTags("");
      navigate(`/community/${r.id}`);
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <>
      <Button onClick={() => setOpen(true)} className={className}>
        <PenSquare size={16} /> Neuer Beitrag
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className={styles.dialog}>
          <DialogHeader>
            <DialogTitle>Beitrag erstellen</DialogTitle>
            <DialogDescription>
              Teilen Sie Fragen, Erfahrungen und Best Practices. Bitte beachten Sie die Community-Regeln.
            </DialogDescription>
          </DialogHeader>
          <div className={styles.grid}>
            <label className={styles.field}>
              <span>Art</span>
              <Select value={type} onValueChange={(v) => setType(v as InputType["type"])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {sapCatalog.postTypeLabels[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className={styles.field}>
              <span>Fachgruppe / Modul</span>
              <Select value={module} onValueChange={setModule}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">Allgemein</SelectItem>
                  {sapCatalog.modules.map((mm) => (
                    <SelectItem key={mm.code} value={mm.code}>
                      {mm.code} – {mm.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
          </div>
          <label className={styles.field}>
            <span>Titel</span>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Worum geht es?" maxLength={160} />
          </label>
          <label className={styles.field}>
            <span>Inhalt</span>
            <Textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Beschreiben Sie Ihr Anliegen so konkret wie möglich …" />
          </label>
          <label className={styles.field}>
            <span>Schlagwörter (kommagetrennt, optional)</span>
            <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="z. B. Migration, Clean Core" />
          </label>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={() => m.mutate()} disabled={m.isPending || title.length < 8 || body.length < 20}>
              {m.isPending ? "Wird veröffentlicht…" : "Veröffentlichen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};