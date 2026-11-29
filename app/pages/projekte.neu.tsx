import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sparkles, Wand2, Send, Info, Building2 } from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { sapCatalog } from "../helpers/sapCatalog";
import { postAiProjectDraft, OutputType as DraftOut } from "../endpoints/ai/project_draft_POST.schema";
import { postProjectCreate, InputType } from "../endpoints/projects/create_POST.schema";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Textarea } from "../components/Textarea";
import { Slider } from "../components/Slider";
import { Switch } from "../components/Switch";
import { Spinner } from "../components/Spinner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { ChipPicker } from "../components/ChipPicker";
import { ListInput } from "../components/ListInput";
import { DateField } from "../components/DateField";
import { Field } from "../components/Field";
import { MatchScore } from "../components/MatchScore";
import { VerifiedBadge } from "../components/VerifiedBadge";
import styles from "./projekte.neu.module.css";

const EXAMPLE =
  "Wir suchen einen SAP CO Berater für ein S/4HANA Projekt im Raum NRW, 80 % Remote, Start Januar, Laufzeit 12 Monate. Branche Chemie, Brownfield-Conversion, Ergebnis- und Marktsegmentrechnung im Fokus.";

const EMPTY: InputType = {
  title: "",
  description: "",
  tasks: [],
  modules: [],
  technologies: [],
  industry: "",
  city: "",
  region: "",
  remotePercent: 60,
  durationMonths: 6,
  startDate: null,
  contractType: "freelance",
  seniority: "senior",
  minYears: 5,
  dayRateMin: null,
  dayRateMax: null,
  languages: ["Deutsch"],
  certifications: [],
  projectApproach: null,
  requiresS4: false,
  requiresLeadership: false,
  requiresInternational: false,
};

export default function NewProjectPage() {
  const { authState } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [prompt, setPrompt] = useState("");
  const [form, setForm] = useState<InputType>(EMPTY);
  const [ai, setAi] = useState<DraftOut | null>(null);
  const set = <K extends keyof InputType>(k: K, v: InputType[K]) => setForm((f) => ({ ...f, [k]: v }));

  const draft = useMutation({
    mutationFn: () => postAiProjectDraft({ prompt }),
    onSuccess: (r) => {
      setAi(r);
      setForm({ ...r.draft, startDate: r.draft.startDate ? new Date(r.draft.startDate) : null });
      toast.success("Entwurf erstellt – bitte prüfen und bei Bedarf anpassen.");
    },
    onError: (e) => toast.error(e.message),
  });

  const create = useMutation({
    mutationFn: () => postProjectCreate(form),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Projekt veröffentlicht. ${r.notified} passende Berater wurden benachrichtigt.`);
      navigate(`/projekte/${r.id}`);
    },
    onError: (e) => toast.error(e.message),
  });

  if (authState.type === "authenticated" && authState.user.accountType !== "company") {
    return (
      <div className={styles.container}>
        <Panel className={styles.notice}>
          <Building2 size={28} />
          <h2>Projekte veröffentlichen Unternehmen und Personalberatungen</h2>
          <p>Sie sind mit einem Beraterkonto angemeldet. Finden Sie passende Projekte in der Projektsuche.</p>
          <Button asChild><Link to="/projekte">Zur Projektsuche</Link></Button>
        </Panel>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Projekt veröffentlichen – vlori</title>
      </Helmet>
      <PageHeader
        kicker="Kostenlos veröffentlichen"
        title="Neues SAP-Projekt"
        subtitle="Beschreiben Sie Ihr Vorhaben in eigenen Worten – der KI-Projektassistent erstellt Ausschreibung, Skill-Profil, Senioritätslevel und marktgerechten Tagessatz."
      />
      <div className={styles.container}>
        <Panel className={styles.assistant}>
          <div className={styles.assistantHead}>
            <span className={styles.aiIcon}><Sparkles size={18} /></span>
            <div>
              <h2>KI-Projektassistent</h2>
              <p>Natürliche Sprache rein, vollständige Projektausschreibung raus.</p>
            </div>
          </div>
          <Textarea
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`z. B. „${EXAMPLE}“`}
          />
          <div className={styles.assistantActions}>
            <button type="button" className={styles.exampleBtn} onClick={() => setPrompt(EXAMPLE)}>
              Beispiel einfügen
            </button>
            <Button onClick={() => draft.mutate()} disabled={draft.isPending || prompt.trim().length < 15}>
              {draft.isPending ? <Spinner size="sm" /> : <Wand2 size={16} />}
              {draft.isPending ? "Analysiere …" : "Ausschreibung erstellen"}
            </Button>
          </div>
          {ai && (
            <div className={styles.aiResult}>
              {ai.draft.rateRationale && (
                <p className={styles.rationale}>
                  <Info size={14} /> <strong>Tagessatz-Empfehlung:</strong> {sapCatalog.formatRate(ai.draft.dayRateMin, ai.draft.dayRateMax)} – {ai.draft.rateRationale}
                </p>
              )}
              <p className={styles.candHead}>Vorgeschlagene Kandidaten aus dem Talentpool</p>
              <ul className={styles.candidates}>
                {ai.candidates.map((c) => (
                  <li key={c.userId}>
                    <MatchScore score={c.matchScore} size="sm" />
                    <div>
                      <Link to={`/berater/${c.userId}`} target="_blank" className={styles.candName}>
                        {c.name} {c.verified && <VerifiedBadge />}
                      </Link>
                      <span>{c.headline}{c.dayRate ? ` · ${sapCatalog.currency.format(c.dayRate)}` : ""}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>

        <Panel title="Projektdetails">
          <div className={styles.grid}>
            <Field label="Projekttitel" wide>
              <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="z. B. SAP S/4HANA FI/CO Berater (m/w/d) – Brownfield-Conversion" />
            </Field>
            <Field label="Beschreibung" wide>
              <Textarea rows={6} value={form.description} onChange={(e) => set("description", e.target.value)} />
            </Field>
            <Field label="Aufgaben" wide hint="Mit Enter hinzufügen">
              <ListInput value={form.tasks} onChange={(v) => set("tasks", v)} placeholder="Aufgabe hinzufügen" />
            </Field>
            <Field label="SAP-Module" wide>
              <ChipPicker mono options={sapCatalog.moduleCodes} value={form.modules} onChange={(v) => set("modules", v)} />
            </Field>
            <Field label="Technologien" wide>
              <ChipPicker mono options={sapCatalog.technologies} value={form.technologies} onChange={(v) => set("technologies", v)} />
            </Field>
            <Field label="Branche">
              <Select value={form.industry || "__empty"} onValueChange={(v) => set("industry", v === "__empty" ? "" : v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__empty">Keine Angabe</SelectItem>
                  {sapCatalog.industries.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Vorgehen">
              <Select value={form.projectApproach ?? "__empty"} onValueChange={(v) => set("projectApproach", v === "__empty" ? null : v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__empty">Keine Angabe</SelectItem>
                  {["Greenfield", "Brownfield", "Bluefield"].map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Einsatzort (Stadt)">
              <Input value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="z. B. Düsseldorf" />
            </Field>
            <Field label="Region">
              <Select value={form.region || "__empty"} onValueChange={(v) => set("region", v === "__empty" ? "" : v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__empty">Keine Angabe</SelectItem>
                  {sapCatalog.regions.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label={`Remote-Anteil: ${form.remotePercent} %`}>
              <Slider value={[form.remotePercent]} min={0} max={100} step={10} onValueChange={([v]) => set("remotePercent", v)} />
            </Field>
            <Field label={`Laufzeit: ${form.durationMonths} Monate`}>
              <Slider value={[form.durationMonths]} min={1} max={36} step={1} onValueChange={([v]) => set("durationMonths", v)} />
            </Field>
            <Field label="Projektstart">
              <DateField value={form.startDate} onChange={(d) => set("startDate", d)} />
            </Field>
            <Field label="Vertragsart">
              <Select value={form.contractType} onValueChange={(v) => set("contractType", v as InputType["contractType"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(sapCatalog.contractLabels).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Erfahrungslevel">
              <Select value={form.seniority} onValueChange={(v) => set("seniority", v as InputType["seniority"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(sapCatalog.seniorityLabels).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Mindestens Jahre SAP-Erfahrung">
              <Input type="number" min={0} max={40} value={form.minYears} onChange={(e) => set("minYears", Number(e.target.value) || 0)} />
            </Field>
            <Field label="Tagessatz von (€)">
              <Input type="number" value={form.dayRateMin ?? ""} onChange={(e) => set("dayRateMin", e.target.value ? Number(e.target.value) : null)} />
            </Field>
            <Field label="Tagessatz bis (€)">
              <Input type="number" value={form.dayRateMax ?? ""} onChange={(e) => set("dayRateMax", e.target.value ? Number(e.target.value) : null)} />
            </Field>
            <Field label="Sprachen" wide>
              <ChipPicker options={sapCatalog.languages} value={form.languages} onChange={(v) => set("languages", v)} />
            </Field>
            <Field label="Gewünschte Zertifizierungen" wide>
              <ListInput value={form.certifications} onChange={(v) => set("certifications", v)} placeholder="z. B. SAP Certified Associate – S/4HANA Management Accounting" />
            </Field>
            <div className={styles.switches}>
              <label><Switch checked={form.requiresS4} onCheckedChange={(v) => set("requiresS4", v)} /> S/4HANA-Erfahrung erforderlich</label>
              <label><Switch checked={form.requiresLeadership} onCheckedChange={(v) => set("requiresLeadership", v)} /> Führungserfahrung erforderlich</label>
              <label><Switch checked={form.requiresInternational} onCheckedChange={(v) => set("requiresInternational", v)} /> Internationale Projekterfahrung</label>
            </div>
          </div>
        </Panel>

        <div className={styles.submitBar}>
          <p>
            Die Veröffentlichung ist kostenlos. Hervorgehobene Platzierung <span className={styles.soon}>demnächst verfügbar</span>.
          </p>
          <Button size="lg" onClick={() => create.mutate()} disabled={create.isPending}>
            {create.isPending ? <Spinner size="sm" /> : <Send size={16} />} Projekt veröffentlichen
          </Button>
        </div>
      </div>
    </>
  );
}