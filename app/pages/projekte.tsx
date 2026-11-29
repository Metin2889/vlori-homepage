import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search, SlidersHorizontal, BellPlus, X, Sparkles } from "lucide-react";
import { postProjectsSearch, InputType } from "../endpoints/projects/search_POST.schema";
import { postSearchAgentCreate } from "../endpoints/search_agents/create_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { useDebounce } from "../helpers/useDebounce";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { Slider } from "../components/Slider";
import { Skeleton } from "../components/Skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../components/Sheet";
import { FilterGroup } from "../components/FilterGroup";
import { ProjectCard } from "../components/ProjectCard";
import styles from "./projekte.module.css";

type Filters = {
  modules: string[];
  technologies: string[];
  industries: string[];
  regions: string[];
  contractTypes: string[];
  seniority: string[];
  minRemote: number;
  maxDuration: string;
  start: string;
};

const EMPTY: Filters = {
  modules: [],
  technologies: [],
  industries: [],
  regions: [],
  contractTypes: [],
  seniority: [],
  minRemote: 0,
  maxDuration: "any",
  start: "any",
};

export default function ProjectSearchPage() {
  const [params] = useSearchParams();
  const { authState } = useAuth();
  const user = authState.type === "authenticated" ? authState.user : null;
  const [q, setQ] = useState(params.get("q") ?? "");
  const [filters, setFilters] = useState<Filters>({
    ...EMPTY,
    modules: params.get("module") ? [params.get("module")!] : [],
  });
  const [sort, setSort] = useState<string>("auto");
  const debouncedQ = useDebounce(q, 300);

  const input: InputType = useMemo(() => {
    const startBefore =
      filters.start === "any"
        ? undefined
        : new Date(Date.now() + Number(filters.start) * 86400000);
    return {
      q: debouncedQ || undefined,
      modules: filters.modules,
      technologies: filters.technologies,
      industries: filters.industries,
      regions: filters.regions,
      contractTypes: filters.contractTypes as InputType["contractTypes"],
      seniority: filters.seniority as InputType["seniority"],
      minRemote: filters.minRemote || undefined,
      maxDuration: filters.maxDuration === "any" ? undefined : Number(filters.maxDuration),
      startBefore,
      sort: sort === "auto" ? undefined : (sort as InputType["sort"]),
      limit: 60,
    };
  }, [debouncedQ, filters, sort]);

  const { data, isFetching, error } = useQuery({
    queryKey: ["projects", "search", input],
    queryFn: () => postProjectsSearch(input),
    placeholderData: (prev) => prev,
  });

  const saveAgent = useMutation({
    mutationFn: () => {
      const parts = [...filters.modules, ...filters.regions.slice(0, 1)];
      if (filters.minRemote) parts.push(`≥ ${filters.minRemote} % Remote`);
      if (debouncedQ) parts.unshift(`„${debouncedQ}“`);
      return postSearchAgentCreate({
        name: parts.length ? parts.join(" · ") : "Alle SAP-Projekte",
        filters: { ...filters, q: debouncedQ },
      });
    },
    onSuccess: () => toast.success("Suchauftrag gespeichert – wir benachrichtigen Sie bei neuen Treffern."),
    onError: (e) => toast.error(e.message),
  });

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setFilters((f) => ({ ...f, [k]: v }));
  const activeChips = [
    ...filters.modules.map((v) => ({ k: "modules" as const, v, l: v })),
    ...filters.technologies.map((v) => ({ k: "technologies" as const, v, l: v })),
    ...filters.industries.map((v) => ({ k: "industries" as const, v, l: v })),
    ...filters.regions.map((v) => ({ k: "regions" as const, v, l: v })),
    ...filters.contractTypes.map((v) => ({ k: "contractTypes" as const, v, l: sapCatalog.contractLabels[v] })),
    ...filters.seniority.map((v) => ({ k: "seniority" as const, v, l: sapCatalog.seniorityLabels[v] })),
  ];
  const hasFilters = activeChips.length > 0 || filters.minRemote > 0 || filters.maxDuration !== "any" || filters.start !== "any";

  const filterPanel = (
    <div className={styles.filters}>
      <FilterGroup
        title="SAP-Modul"
        options={sapCatalog.modules.map((m) => ({ value: m.code, label: m.code, hint: m.name }))}
        selected={filters.modules}
        onChange={(v) => set("modules", v)}
        initialVisible={8}
        mono
      />
      <fieldset className={styles.rangeGroup}>
        <legend className={styles.legend}>Remote-Anteil mind.</legend>
        <div className={styles.rangeRow}>
          <Slider
            value={[filters.minRemote]}
            min={0}
            max={100}
            step={10}
            onValueChange={(v) => set("minRemote", v[0])}
            aria-label="Mindest-Remote-Anteil"
          />
          <span className={styles.rangeVal}>{filters.minRemote} %</span>
        </div>
      </fieldset>
      <div className={styles.selectRow}>
        <label className={styles.legend} htmlFor="duration">Projektdauer</label>
        <Select value={filters.maxDuration} onValueChange={(v) => set("maxDuration", v)}>
          <SelectTrigger id="duration">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Beliebig</SelectItem>
            <SelectItem value="3">bis 3 Monate</SelectItem>
            <SelectItem value="6">bis 6 Monate</SelectItem>
            <SelectItem value="12">bis 12 Monate</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className={styles.selectRow}>
        <label className={styles.legend} htmlFor="start">Startdatum</label>
        <Select value={filters.start} onValueChange={(v) => set("start", v)}>
          <SelectTrigger id="start">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Beliebig</SelectItem>
            <SelectItem value="30">innerhalb 30 Tagen</SelectItem>
            <SelectItem value="60">innerhalb 2 Monaten</SelectItem>
            <SelectItem value="90">innerhalb 3 Monaten</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <FilterGroup
        title="Vertragsart"
        options={Object.entries(sapCatalog.contractLabels).map(([value, label]) => ({ value, label }))}
        selected={filters.contractTypes}
        onChange={(v) => set("contractTypes", v)}
      />
      <FilterGroup
        title="Erfahrungslevel"
        options={Object.entries(sapCatalog.seniorityLabels).map(([value, label]) => ({ value, label }))}
        selected={filters.seniority}
        onChange={(v) => set("seniority", v)}
      />
      <FilterGroup
        title="Technologie"
        options={sapCatalog.technologies.map((t) => ({ value: t, label: t }))}
        selected={filters.technologies}
        onChange={(v) => set("technologies", v)}
        initialVisible={6}
        mono
      />
      <FilterGroup
        title="Branche"
        options={sapCatalog.industries.map((t) => ({ value: t, label: t }))}
        selected={filters.industries}
        onChange={(v) => set("industries", v)}
      />
      <FilterGroup
        title="Standort / Region"
        options={sapCatalog.regions.map((t) => ({ value: t, label: t }))}
        selected={filters.regions}
        onChange={(v) => set("regions", v)}
      />
    </div>
  );

  return (
    <>
      <Helmet>
        <title>SAP-Projekte finden – vlori</title>
      </Helmet>
      <div className={styles.top}>
        <div className={styles.container}>
          <h1 className={styles.h1}>SAP-Projekte</h1>
          <p className={styles.sub}>
            Freelance-Projekte, Festanstellungen und Arbeitnehmerüberlassung – ausschließlich im SAP-Umfeld.
          </p>
          <div className={styles.searchRow}>
            <div className={styles.searchField}>
              <Search size={18} className={styles.searchIcon} aria-hidden="true" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Suchbegriff, Modul, Technologie oder Unternehmen"
                aria-label="Projekte durchsuchen"
                className={styles.searchInput}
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
                {filterPanel}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <div className={`${styles.container} ${styles.layout}`}>
        <aside className={styles.sidebar} aria-label="Filter">
          {filterPanel}
        </aside>

        <section className={styles.results} aria-live="polite">
          <div className={styles.resultsHead}>
            <div>
              <strong className={styles.count}>{data?.total ?? "–"}</strong> passende Projekte
              {data?.personalized && (
                <span className={styles.personal}>
                  <Sparkles size={13} /> mit persönlichem Match Score
                </span>
              )}
            </div>
            <div className={styles.headActions}>
              {user && (
                <Button variant="ghost" size="sm" onClick={() => saveAgent.mutate()} disabled={saveAgent.isPending}>
                  <BellPlus size={15} /> Suchauftrag speichern
                </Button>
              )}
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className={styles.sortTrigger} aria-label="Sortierung">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">{data?.personalized ? "Bester Match" : "Relevanz"}</SelectItem>
                  <SelectItem value="neueste">Neueste zuerst</SelectItem>
                  <SelectItem value="tagessatz">Höchster Tagessatz</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {hasFilters && (
            <div className={styles.chips}>
              {activeChips.map((c) => (
                <button
                  key={`${c.k}-${c.v}`}
                  type="button"
                  className={styles.chip}
                  onClick={() => set(c.k, (filters[c.k] as string[]).filter((x) => x !== c.v))}
                >
                  {c.l} <X size={12} />
                </button>
              ))}
              <button type="button" className={styles.clearAll} onClick={() => setFilters(EMPTY)}>
                Alle Filter zurücksetzen
              </button>
            </div>
          )}

          {!user && (
            <div className={styles.hint}>
              <Sparkles size={16} />
              <span>
                <Link to="/registrieren?typ=berater">Kostenloses Expertenprofil anlegen</Link> und für jedes Projekt
                Ihren persönlichen Match Score sehen.
              </span>
            </div>
          )}

          {error ? (
            <p className={styles.error}>Projekte konnten nicht geladen werden: {error.message}</p>
          ) : isFetching && !data ? (
            <div className={styles.list}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className={styles.skeleton} />
              ))}
            </div>
          ) : data && data.projects.length === 0 ? (
            <div className={styles.empty}>
              <h2>Keine Projekte gefunden</h2>
              <p>Passen Sie die Filter an oder speichern Sie einen Suchauftrag – wir melden uns bei neuen Treffern.</p>
              <Button variant="outline" onClick={() => setFilters(EMPTY)}>
                Filter zurücksetzen
              </Button>
            </div>
          ) : (
            <div className={`${styles.list} ${isFetching ? styles.fetching : ""}`}>
              {data?.projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}