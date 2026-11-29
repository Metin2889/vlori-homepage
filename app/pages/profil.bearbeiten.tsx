import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sparkles, FileText, Save, Plus, Trash2, Eye, BadgeCheck, ShieldCheck } from "lucide-react";
import { getProfileMe, EditableConsultant, EditableCompany } from "../endpoints/profile/me_GET.schema";
import { postProfileUpdate } from "../endpoints/profile/update_POST.schema";
import { postAiCvParse } from "../endpoints/ai/cv_parse_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { profileCompleteness } from "../helpers/profileCompleteness";
import { AUTH_QUERY_KEY, useAuth } from "../helpers/useAuth";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Textarea } from "../components/Textarea";
import { Slider } from "../components/Slider";
import { Switch } from "../components/Switch";
import { Spinner } from "../components/Spinner";
import { Skeleton } from "../components/Skeleton";
import { Progress } from "../components/Progress";
import { FileDropzone } from "../components/FileDropzone";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/Dialog";
import { ChipPicker } from "../components/ChipPicker";
import { ListInput } from "../components/ListInput";
import { DateField } from "../components/DateField";
import { Field } from "../components/Field";
import styles from "./profil.bearbeiten.module.css";

export default function EditProfilePage() {
  const { data, error } = useQuery({ queryKey: ["profile", "me"], queryFn: () => getProfileMe() });
  return (
    <>
      <Helmet>
        <title>Profil bearbeiten – vlori</title>
      </Helmet>
      {!data ? (
        <div className={styles.container}>
          {error ? <p className={styles.error}>{error.message}</p> : <Skeleton className={styles.sk} />}
        </div>
      ) : data.kind === "consultant" ? (
        <ConsultantEditor initialName={data.displayName} verified={data.verified} initial={data.profile} />
      ) : (
        <CompanyEditor initialName={data.displayName} verified={data.verified} companyId={data.companyId} initial={data.company} />
      )}
    </>
  );
}

function useSaveName() {
  const qc = useQueryClient();
  const { authState } = useAuth();
  return (name: string) => {
    if (authState.type === "authenticated") qc.setQueryData(AUTH_QUERY_KEY, { ...authState.user, displayName: name });
    qc.invalidateQueries({ queryKey: ["profile"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["consultant"] });
    qc.invalidateQueries({ queryKey: ["company"] });
  };
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1] ?? "");
    r.onerror = () => rej(new Error("Datei konnte nicht gelesen werden"));
    r.readAsDataURL(file);
  });
}

function ConsultantEditor({ initial, initialName, verified }: { initial: EditableConsultant; initialName: string; verified: boolean }) {
  const [p, setP] = useState<EditableConsultant>(initial);
  const [name, setName] = useState(initialName);
  const [cvOpen, setCvOpen] = useState(false);
  const [cvText, setCvText] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const onSaved = useSaveName();
  const { authState } = useAuth();
  useEffect(() => setP(initial), [initial]);
  const set = <K extends keyof EditableConsultant>(k: K, v: EditableConsultant[K]) => setP((x) => ({ ...x, [k]: v }));
  const completeness = profileCompleteness(p);

  const save = useMutation({
    mutationFn: () => postProfileUpdate({ kind: "consultant", displayName: name, profile: p }),
    onSuccess: () => {
      toast.success("Profil gespeichert – Ihre Matches werden neu berechnet.");
      onSaved(name);
    },
    onError: (e) => toast.error(e.message),
  });

  const parse = useMutation({
    mutationFn: async () => postAiCvParse({ text: cvText || undefined, pdfBase64: cvFile ? await fileToBase64(cvFile) : undefined }),
    onSuccess: (r) => {
      setP((x) => ({ ...x, ...r.profile }));
      setCvOpen(false);
      toast.success(`${r.summary} Bitte prüfen und speichern.`);
    },
    onError: (e) => toast.error(e.message),
  });

  const updateCareer = (i: number, k: string, v: string) =>
    set("career", p.career.map((c, idx) => (idx === i ? { ...c, [k]: v } : c)));
  const updateRef = (i: number, k: string, v: any) =>
    set("projectReferences", p.projectReferences.map((c, idx) => (idx === i ? { ...c, [k]: v } : c)));

  return (
    <>
      <PageHeader
        kicker="Expertenprofil"
        title="Mein SAP-Expertenprofil"
        subtitle="Mehr als ein Lebenslauf: Je vollständiger Ihr Profil, desto präziser findet der Match Score passende Projekte."
        actions={
          <>
            {authState.type === "authenticated" && (
              <Button asChild variant="outline"><Link to={`/berater/${authState.user.id}`}><Eye size={16} /> Öffentliche Ansicht</Link></Button>
            )}
            <Button variant="outline" onClick={() => setCvOpen(true)}><Sparkles size={16} /> Lebenslauf mit KI importieren</Button>
          </>
        }
      />
      <div className={styles.layout}>
        <div className={styles.main}>
          <Panel title="Basisdaten">
            <div className={styles.grid}>
              <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label="Headline"><Input value={p.headline} onChange={(e) => set("headline", e.target.value)} placeholder="z. B. SAP S/4HANA MM/SD Senior Consultant" /></Field>
              <Field label="Über mich" wide><Textarea rows={5} value={p.bio} onChange={(e) => set("bio", e.target.value)} /></Field>
              <Field label="Wohnort"><Input value={p.city} onChange={(e) => set("city", e.target.value)} /></Field>
              <Field label="Region">
                <Select value={p.region || "__empty"} onValueChange={(v) => set("region", v === "__empty" ? "" : v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__empty">Keine Angabe</SelectItem>
                    {sapCatalog.regions.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </Panel>

          <Panel title="SAP-Kompetenzen">
            <div className={styles.grid}>
              <Field label="SAP-Module" wide><ChipPicker mono options={sapCatalog.moduleCodes} value={p.modules} onChange={(v) => set("modules", v)} /></Field>
              <Field label="Technologien" wide><ChipPicker mono options={sapCatalog.technologies} value={p.technologies} onChange={(v) => set("technologies", v)} /></Field>
              <Field label="Branchenerfahrung" wide><ChipPicker options={sapCatalog.industries} value={p.industries} onChange={(v) => set("industries", v)} /></Field>
              <Field label="Projektvorgehen" wide><ChipPicker options={["Greenfield", "Brownfield", "Bluefield"]} value={p.projectApproaches} onChange={(v) => set("projectApproaches", v)} /></Field>
              <Field label="Jahre SAP-Erfahrung"><Input type="number" min={0} max={50} value={p.yearsExperience} onChange={(e) => set("yearsExperience", Number(e.target.value) || 0)} /></Field>
              <Field label="Senioritätslevel">
                <Select value={p.seniority} onValueChange={(v) => set("seniority", v as EditableConsultant["seniority"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(sapCatalog.seniorityLabels).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Zertifizierungen" wide><ListInput value={p.certifications} onChange={(v) => set("certifications", v)} placeholder="z. B. SAP Certified Application Associate – SAP S/4HANA Sourcing and Procurement" /></Field>
              <Field label="Sprachen" wide><ChipPicker options={sapCatalog.languages} value={p.languages} onChange={(v) => set("languages", v)} /></Field>
              <Field label="Soft Skills" wide><ListInput value={p.softSkills} onChange={(v) => set("softSkills", v)} placeholder="z. B. Workshop-Moderation" /></Field>
              <div className={styles.switches}>
                <label><Switch checked={p.s4Experience} onCheckedChange={(v) => set("s4Experience", v)} /> S/4HANA-Transformationserfahrung</label>
                <label><Switch checked={p.leadership} onCheckedChange={(v) => set("leadership", v)} /> Führungs- / Teamleitungserfahrung</label>
                <label><Switch checked={p.international} onCheckedChange={(v) => set("international", v)} /> Internationale Projekte / Rollouts</label>
              </div>
            </div>
          </Panel>

          <Panel title="Konditionen & Verfügbarkeit">
            <div className={styles.grid}>
              <Field label="Tagessatz (€)"><Input type="number" value={p.dayRate ?? ""} onChange={(e) => set("dayRate", e.target.value ? Number(e.target.value) : null)} /></Field>
              <Field label="Verfügbar ab"><DateField value={p.availableFrom} onChange={(d) => set("availableFrom", d)} /></Field>
              <Field label={`Bevorzugter Remote-Anteil: ${p.remotePercent} %`}><Slider value={[p.remotePercent]} min={0} max={100} step={10} onValueChange={([v]) => set("remotePercent", v)} /></Field>
              <Field label={`Reisebereitschaft: ${p.travelWillingness} %`}><Slider value={[p.travelWillingness]} min={0} max={100} step={10} onValueChange={([v]) => set("travelWillingness", v)} /></Field>
              <Field label="Vertragsarten" wide>
                <ChipPicker
                  options={Object.values(sapCatalog.contractLabels)}
                  value={p.contractTypes.map((c) => sapCatalog.contractLabels[c] ?? c)}
                  onChange={(v) => set("contractTypes", v.map((l) => Object.entries(sapCatalog.contractLabels).find(([, x]) => x === l)?.[0] ?? l))}
                />
              </Field>
            </div>
          </Panel>

          <Panel
            title="SAP-Karriereverlauf"
            action={<Button size="sm" variant="outline" onClick={() => set("career", [...p.career, { from: "", to: "heute", role: "", company: "", description: "" }])}><Plus size={14} /> Station</Button>}
          >
            {p.career.length === 0 && <p className={styles.muted}>Noch keine Stationen erfasst.</p>}
            <div className={styles.repeat}>
              {p.career.map((c, i) => (
                <div key={i} className={styles.repeatItem}>
                  <div className={styles.grid4}>
                    <Input placeholder="von (MM/JJJJ)" value={c.from} onChange={(e) => updateCareer(i, "from", e.target.value)} />
                    <Input placeholder="bis" value={c.to} onChange={(e) => updateCareer(i, "to", e.target.value)} />
                    <Input placeholder="Rolle" value={c.role} onChange={(e) => updateCareer(i, "role", e.target.value)} />
                    <Input placeholder="Unternehmen" value={c.company} onChange={(e) => updateCareer(i, "company", e.target.value)} />
                  </div>
                  <Textarea rows={2} placeholder="Beschreibung" value={c.description} onChange={(e) => updateCareer(i, "description", e.target.value)} />
                  <Button variant="ghost" size="sm" onClick={() => set("career", p.career.filter((_, idx) => idx !== i))}><Trash2 size={14} /> Entfernen</Button>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="Projektreferenzen"
            action={<Button size="sm" variant="outline" onClick={() => set("projectReferences", [...p.projectReferences, { title: "", client: "", industry: "", modules: [], period: "", description: "" }])}><Plus size={14} /> Referenz</Button>}
          >
            {p.projectReferences.length === 0 && <p className={styles.muted}>Referenzen erhöhen Ihren Match Score und das Vertrauen von Auftraggebern.</p>}
            <div className={styles.repeat}>
              {p.projectReferences.map((r, i) => (
                <div key={i} className={styles.repeatItem}>
                  <div className={styles.grid}>
                    <Input placeholder="Projekttitel" value={r.title} onChange={(e) => updateRef(i, "title", e.target.value)} />
                    <Input placeholder="Kunde (anonymisiert)" value={r.client} onChange={(e) => updateRef(i, "client", e.target.value)} />
                    <Input placeholder="Zeitraum" value={r.period} onChange={(e) => updateRef(i, "period", e.target.value)} />
                    <Input placeholder="Branche" value={r.industry} onChange={(e) => updateRef(i, "industry", e.target.value)} />
                  </div>
                  <ChipPicker mono options={sapCatalog.moduleCodes.slice(0, 13)} value={r.modules} onChange={(v) => updateRef(i, "modules", v)} />
                  <Textarea rows={2} placeholder="Beschreibung, Rolle, Ergebnis" value={r.description} onChange={(e) => updateRef(i, "description", e.target.value)} />
                  <Button variant="ghost" size="sm" onClick={() => set("projectReferences", p.projectReferences.filter((_, idx) => idx !== i))}><Trash2 size={14} /> Entfernen</Button>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <aside className={styles.side}>
          <Panel title="Profilstärke">
            <span className={styles.bigNum}>{completeness.percent} %</span>
            <Progress value={completeness.percent} />
            {completeness.missing.length > 0 && (
              <ul className={styles.missing}>{completeness.missing.map((m) => <li key={m}>{m}</li>)}</ul>
            )}
            <Button className={styles.full} onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending ? <Spinner size="sm" /> : <Save size={16} />} Profil speichern
            </Button>
          </Panel>
          <Panel title={<><ShieldCheck size={17} /> Verifizierung</>}>
            {verified ? (
              <p className={styles.verified}><BadgeCheck size={16} /> Ihr Profil ist verifiziert.</p>
            ) : (
              <p className={styles.muted}>Verifizierte Profile (Identität & Zertifikate) erhalten mehr Anfragen. Die Prüfung erfolgt manuell durch unser Team – <span className={styles.soon}>demnächst verfügbar</span>.</p>
            )}
          </Panel>
        </aside>
      </div>

      <Dialog open={cvOpen} onOpenChange={setCvOpen}>
        <DialogContent className={styles.dialog}>
          <DialogHeader>
            <DialogTitle>KI-Beraterassistent</DialogTitle>
            <DialogDescription>
              Laden Sie Ihren Lebenslauf als PDF hoch oder fügen Sie den Text ein. Die KI erstellt Skill-Matrix, Modulübersicht, Karriereverlauf und Projektportfolio. Ihre Datei wird nicht gespeichert.
            </DialogDescription>
          </DialogHeader>
          <FileDropzone
            accept=".pdf,application/pdf"
            maxSize={3 * 1024 * 1024}
            icon={<FileText size={32} />}
            title={cvFile ? cvFile.name : "PDF hier ablegen oder klicken"}
            subtitle="Max. 3 MB"
            onFilesSelected={(f) => setCvFile(f[0] ?? null)}
          />
          <p className={styles.or}>oder Text einfügen</p>
          <Textarea rows={6} value={cvText} onChange={(e) => setCvText(e.target.value)} placeholder="Lebenslauf / Projektliste hier einfügen …" />
          <Button onClick={() => parse.mutate()} disabled={parse.isPending || (!cvFile && cvText.trim().length < 40)}>
            {parse.isPending ? <Spinner size="sm" /> : <Sparkles size={16} />} {parse.isPending ? "Analysiere Lebenslauf …" : "Profil erstellen"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CompanyEditor({ initial, initialName, verified, companyId }: { initial: EditableCompany; initialName: string; verified: boolean; companyId: number }) {
  const [c, setC] = useState<EditableCompany>(initial);
  const [name, setName] = useState(initialName);
  const onSaved = useSaveName();
  const set = <K extends keyof EditableCompany>(k: K, v: EditableCompany[K]) => setC((x) => ({ ...x, [k]: v }));
  const save = useMutation({
    mutationFn: () => postProfileUpdate({ kind: "company", displayName: name, company: c }),
    onSuccess: () => {
      toast.success("Unternehmensprofil gespeichert");
      onSaved(name);
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <>
      <PageHeader
        kicker="Unternehmensprofil"
        title={c.name || "Unternehmensprofil"}
        subtitle="Ein vollständiges, verifiziertes Profil schafft Vertrauen bei SAP-Experten."
        actions={<Button asChild variant="outline"><Link to={`/unternehmen/${companyId}`}><Eye size={16} /> Öffentliche Ansicht</Link></Button>}
      />
      <div className={styles.layout}>
        <div className={styles.main}>
          <Panel title="Angaben">
            <div className={styles.grid}>
              <Field label="Ansprechpartner/in"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label="Firmenname"><Input value={c.name} onChange={(e) => set("name", e.target.value)} /></Field>
              <Field label="Art">
                <Select value={c.kind || "Unternehmen"} onValueChange={(v) => set("kind", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Unternehmen", "Personalberatung", "SAP-Beratungshaus", "Öffentliche Einrichtung"].map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Branche">
                <Select value={c.industry || "__empty"} onValueChange={(v) => set("industry", v === "__empty" ? "" : v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__empty">Keine Angabe</SelectItem>
                    {sapCatalog.industries.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Größe">
                <Select value={c.companySize || "__empty"} onValueChange={(v) => set("companySize", v === "__empty" ? "" : v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__empty">Keine Angabe</SelectItem>
                    {["1–10", "11–50", "51–250", "251–1.000", "1.001–5.000", "> 5.000"].map((s) => <SelectItem key={s} value={s}>{s} Mitarbeitende</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Standort"><Input value={c.city} onChange={(e) => set("city", e.target.value)} /></Field>
              <Field label="Website" wide><Input value={c.website} onChange={(e) => set("website", e.target.value)} placeholder="https://" /></Field>
              <Field label="Beschreibung" wide><Textarea rows={6} value={c.description} onChange={(e) => set("description", e.target.value)} /></Field>
            </div>
          </Panel>
        </div>
        <aside className={styles.side}>
          <Panel>
            <Button className={styles.fullTop} onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending ? <Spinner size="sm" /> : <Save size={16} />} Speichern
            </Button>
          </Panel>
          <Panel title={<><ShieldCheck size={17} /> Unternehmensverifizierung</>}>
            {verified ? (
              <p className={styles.verified}><BadgeCheck size={16} /> Verifiziert (Handelsregister geprüft)</p>
            ) : (
              <p className={styles.muted}>Die Prüfung über Handelsregister und Domain ist <span className={styles.soon}>demnächst verfügbar</span>.</p>
            )}
          </Panel>
          <Panel title="Recruiting-Pakete">
            <p className={styles.muted}>Unternehmenspakete und Recruiting-Abos sind <span className={styles.soon}>demnächst verfügbar</span>. <Link to="/preise">Details</Link></p>
          </Panel>
        </aside>
      </div>
    </>
  );
}