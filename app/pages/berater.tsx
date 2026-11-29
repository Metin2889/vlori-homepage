import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, Sparkles, Target } from "lucide-react";
import { postConsultantsSearch, InputType } from "../endpoints/consultants/search_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { useDebounce } from "../helpers/useDebounce";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { Slider } from "../components/Slider";
import { Switch } from "../components/Switch";
import { Skeleton } from "../components/Skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../components/Sheet";
import { FilterGroup } from "../components/FilterGroup";
import { ConsultantCard } from "../components/ConsultantCard";
import { PageHeader } from "../components/PageHeader";
import styles from "./berater.module.css";

export default function ConsultantSearchPage() {
  const [params, setParams] = useSearchParams();
  const { authState } = useAuth();
  const isCompany = authState.type === "authenticated" && authState.user.accountType === "company";
  const [q, setQ] = useState(params.get("q") ?? "");
  const [modules, setModules] = useState<string[]>(params.get("module") ? [params.get("module")!] : []);
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [seniority, setSeniority] = useState<string[]>([]);
  const [maxRate, setMaxRate] = useState(1600);
  const [availableSoon, setAvailableSoon] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState("auto");
  const projectId = params.get("projectId") ? Number(params.get("projectId")) : undefined;
  const dq = useDebounce(q, 300);

  const input: InputType = useMemo(
    () => ({
      q: dq || undefined,
      modules,
      technologies,
      industries,
      regions,
      seniority: seniority as InputType["seniority"],
      maxRate: maxRate < 1600 ? maxRate : undefined,
      availableBefore: availableSoon ? new Date(Date.now() + 30 * 86400000) : undefined,
      verifiedOnly,
      projectId,
      sort: sort === "auto" ? undefined : (sort as InputType["sort"]),
      limit: 60,
    }),
    [dq, modules, technologies, industries, regions, seniority, maxRate, availableSoon, verifiedOnly, projectId, sort]
  );

  const { data, isFetching, error } = useQuery({
    queryKey: ["consultants", "search", input],
    queryFn: () => postConsultantsSearch(input),
    placeholderData: (prev) => prev,
  });

  const setProject = (v: string) => {
    const next = new URLSearchParams(params);
    if (v === "__none") next.delete("projectId");
    else next.set("projectId", v);
    setParams(next, { replace: true });
  };

  const panel = (
    <div className={styles.filters}>
      <FilterGroup
        title="SAP-Modul"
        options={sapCatalog.modules.map((m) => ({ value: m.code, label: m.code, hint: m.name }))}
        selected={modules}
        onChange={setModules}
        initialVisible={8}
        mono
      />
      <FilterGroup
        title="Erfahrungslevel"
        options={Object.entries(sapCatalog.seniorityLabels).map(([value, label]) => ({ value, label }))}
        selected={seniority}
        onChange={setSeniority}
      />
      <fieldset className={styles.block}>
        <legend className={styles.legend}>Tagessatz bis</legend>
        <div className={styles.rangeRow}>
          <Slider value={[maxRate]} min={500} max={1600} step={50} onValueChange={(v) => setMaxRate(v[0])} aria-label="Maximaler Tagessatz" />
          <span className={styles.rangeVal}>{maxRate >= 1600 ? "beliebig" : `${maxRate} €`}</span>
        </div>
      </fieldset>
      <label className={styles.switchRow}>
        <span>Verfügbar in 30 Tagen</span>
        <Switch checked={availableSoon} onCheckedChange={setAvailableSoon} />
      </label>
      <label className={styles.switchRow}>
        <span>Nur verifizierte Profile</span>
        <Switch checked={verifiedOnly} onCheckedChange={setVerifiedOnly} />
      </label>
      <FilterGroup
        title="Technologie"
        options={sapCatalog.technologies.map((t) => ({ value: t, label: t }))}
        selected={technologies}
        onChange={setTechnologies}
        mono
      />
      <FilterGroup
        title="Branchenerfahrung"
        options={sapCatalog.industries.map((t) => ({ value: t, label: t }))}
        selected={industries}
        onChange={setIndustries}
      />
      <FilterGroup
        title="Region"
        options={sapCatalog.regions.map((t) => ({ value: t, label: t }))}
        selected={regions}
        onChange={setRegions}
      />
    </div>
  );

  return (
    <>
      <Helmet>
        <title>SAP-Berater finden – vlori</title>
      </Helmet>
      <PageHeader
        kicker={isCompany ? "Live-Talentpool" : "Expertennetzwerk"}
        title="SAP-Beraterinnen & -Berater finden"
        subtitle="Durchsuchen Sie verifizierte Expertenprofile nach Modulen, Technologien, Verfügbarkeit und Tagessatz."
      >
        <div className={styles.searchRow}>
          <div className={styles.searchField}>
            <Search size={18} className={styles.searchIcon} aria-hidden="true" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Name, Modul, Technologie oder Zertifizierung"
              className={styles.searchInput}
              aria-label="Berater durchsuchen"
            />
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className={styles.mobileFilterBtn}>
                <SlidersHorizontal size={16} /> Filter
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className={styles.sheet}>
              <SheetTitle>Filter</SheetTitle>
              {panel}
            </SheetContent>
          </Sheet>
        </div>
        {(isCompany || projectId) && (
          <div className={styles.matchBar}>
            <Target size={18} />
            <span>Match Score berechnen für:</span>
            <Select value={projectId ? String(projectId) : "__none"} onValueChange={setProject}>
              <SelectTrigger className={styles.matchSelect} aria-label="Projekt für Matching">
                <SelectValue placeholder="Projekt wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none">Kein Projekt (alle anzeigen)</SelectItem>
                {data?.matchProject && !data.myProjects.some((p) => p.id === data.matchProject!.id) && (
                  <SelectItem value={String(data.matchProject.id)}>{data.matchProject.title}</SelectItem>
                )}
                {data?.myProjects.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>
                    {p.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </PageHeader>

      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label="Filter">
          {panel}
        </aside>
        <section className={styles.results} aria-live="polite">
          <div className={styles.resultsHead}>
            <span>
              <strong className={styles.count}>{data?.total ?? "–"}</strong> Profile
              {data?.matchProject && (
                <span className={styles.personal}>
                  <Sparkles size={13} /> gerankt nach Match zu „{data.matchProject.title}“
                </span>
              )}
            </span>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className={styles.sortTrigger} aria-label="Sortierung">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">{data?.matchProject ? "Bester Match" : "Empfohlen"}</SelectItem>
                <SelectItem value="bewertung">Bewertung</SelectItem>
                <SelectItem value="verfuegbarkeit">Früheste Verfügbarkeit</SelectItem>
                <SelectItem value="tagessatz">Niedrigster Tagessatz</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {error ? (
            <p className={styles.error}>{error.message}</p>
          ) : isFetching && !data ? (
            <div className={styles.grid}>
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className={styles.skeleton} />
              ))}
            </div>
          ) : data?.consultants.length === 0 ? (
            <div className={styles.empty}>Keine passenden Profile gefunden. Lockern Sie die Filter.</div>
          ) : (
            <div className={`${styles.grid} ${isFetching ? styles.fetching : ""}`}>
              {data?.consultants.map((c) => (
                <ConsultantCard key={c.userId} consultant={c} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}