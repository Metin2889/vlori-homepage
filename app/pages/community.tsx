import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import { Search, Users, ShieldCheck } from "lucide-react";
import { getPosts } from "../endpoints/posts/list_GET.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { useDebounce } from "../helpers/useDebounce";
import { PageHeader } from "../components/PageHeader";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { Skeleton } from "../components/Skeleton";
import { Tabs, TabsList, TabsTrigger } from "../components/Tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select";
import { PostCard } from "../components/PostCard";
import { NewPostDialog } from "../components/NewPostDialog";
import styles from "./community.module.css";

const TABS = [
  ["alle", "Alle"],
  ["diskussion", "Diskussionen"],
  ["frage", "Fragen & Antworten"],
  ["best_practice", "Best Practices"],
  ["erfahrungsbericht", "Erfahrungsberichte"],
  ["kooperation", "Kooperationen"],
] as const;

export default function CommunityPage() {
  const [params, setParams] = useSearchParams();
  const { authState } = useAuth();
  const [tab, setTab] = useState("alle");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"neueste" | "beliebt">("neueste");
  const module = params.get("gruppe") ?? undefined;
  const dq = useDebounce(q, 300);

  const { data, isFetching } = useQuery({
    queryKey: ["posts", "list", tab, module, dq, sort],
    queryFn: () =>
      getPosts({
        type: tab === "alle" ? undefined : tab,
        types: tab === "alle" ? "diskussion,frage,best_practice,erfahrungsbericht,kooperation,blog" : undefined,
        module,
        q: dq || undefined,
        sort,
      }),
    placeholderData: (p) => p,
  });

  const setGroup = (code?: string) => {
    const next = new URLSearchParams(params);
    if (code) next.set("gruppe", code);
    else next.delete("gruppe");
    setParams(next, { replace: true });
  };

  const groupInfo = module ? sapCatalog.modules.find((m) => m.code === module) : undefined;

  return (
    <>
      <Helmet>
        <title>SAP-Community – vlori</title>
      </Helmet>
      <PageHeader
        kicker="Community"
        title={groupInfo ? `Fachgruppe ${groupInfo.code} · ${groupInfo.name}` : "Fachlicher Austausch unter SAP-Profis"}
        subtitle="Fragen stellen, Erfahrungen teilen, Best Practices diskutieren und Kooperationspartner finden."
        actions={
          authState.type === "authenticated" ? (
            <NewPostDialog defaultModule={module} />
          ) : (
            <Button asChild>
              <Link to="/registrieren">Mitdiskutieren – kostenlos registrieren</Link>
            </Button>
          )
        }
      />
      <div className={styles.layout}>
        <aside className={styles.side} aria-label="Fachgruppen">
          <h2 className={styles.sideTitle}>
            <Users size={15} /> Fachgruppen
          </h2>
          <ul className={styles.groups}>
            <li>
              <button type="button" className={`${styles.group} ${!module ? styles.groupActive : ""}`} onClick={() => setGroup()}>
                <span>Alle Gruppen</span>
              </button>
            </li>
            {sapCatalog.modules.map((m) => (
              <li key={m.code}>
                <button
                  type="button"
                  className={`${styles.group} ${module === m.code ? styles.groupActive : ""}`}
                  onClick={() => setGroup(m.code)}
                >
                  <span className={styles.code}>{m.code}</span>
                  <span className={styles.groupCount}>{data?.moduleCounts[m.code] ?? 0}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className={styles.rules}>
            <ShieldCheck size={16} />
            <p>
              Respektvoll, fachlich, werbefrei. <Link to="/info/regeln">Community-Regeln lesen</Link>
            </p>
          </div>
        </aside>

        <section className={styles.main}>
          <div className={styles.toolbar}>
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className={styles.tabs}>
                {TABS.map(([v, l]) => (
                  <TabsTrigger key={v} value={v}>
                    {l}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <div className={styles.searchRow}>
            <div className={styles.searchField}>
              <Search size={16} className={styles.searchIcon} aria-hidden="true" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Beiträge durchsuchen" aria-label="Beiträge durchsuchen" className={styles.searchInput} />
            </div>
            <Select value={sort} onValueChange={(v) => setSort(v as "neueste" | "beliebt")}>
              <SelectTrigger className={styles.sort} aria-label="Sortierung">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="neueste">Neueste</SelectItem>
                <SelectItem value="beliebt">Beliebteste</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {isFetching && !data ? (
            <div className={styles.list}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className={styles.sk} />
              ))}
            </div>
          ) : data?.posts.length === 0 ? (
            <div className={styles.empty}>
              Noch keine Beiträge in dieser Ansicht. Starten Sie die erste Diskussion!
            </div>
          ) : (
            <div className={`${styles.list} ${isFetching ? styles.fetching : ""}`}>
              {data?.posts.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}