import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarDays, MapPin, Video, Users, Check, BookOpen, Newspaper, Sparkles } from "lucide-react";
import { getEvents, EventItem } from "../endpoints/events/list_GET.schema";
import { postEventRegister } from "../endpoints/events/register_POST.schema";
import { getPosts } from "../endpoints/posts/list_GET.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/Button";
import { Badge } from "../components/Badge";
import { Skeleton } from "../components/Skeleton";
import { Tabs, TabsList, TabsTrigger } from "../components/Tabs";
import { PostCard } from "../components/PostCard";
import styles from "./wissen.module.css";

export default function KnowledgePage() {
  const { authState } = useAuth();
  const loggedIn = authState.type === "authenticated";
  const qc = useQueryClient();
  const [eventType, setEventType] = useState("alle");

  const events = useQuery({ queryKey: ["events", loggedIn], queryFn: () => getEvents() });
  const news = useQuery({ queryKey: ["posts", "news"], queryFn: () => getPosts({ type: "news" }) });
  const knowledge = useQuery({
    queryKey: ["posts", "knowledge"],
    queryFn: () => getPosts({ types: "best_practice,blog,erfahrungsbericht", sort: "beliebt" }),
  });

  const reg = useMutation({
    mutationFn: (e: EventItem) => postEventRegister({ eventId: e.id, register: !e.registered }),
    onSuccess: (r) => {
      toast.success(r.registered ? "Angemeldet – Sie erhalten eine Bestätigung." : "Abgemeldet");
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: ["me", "summary"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const shownEvents = (events.data?.events ?? []).filter((e) => eventType === "alle" || e.type === eventType);

  return (
    <>
      <Helmet>
        <title>Wissen, SAP-News & Events – vlori</title>
      </Helmet>
      <PageHeader
        kicker="Wissen & Events"
        title="SAP-News, Wissensdatenbank & Community-Events"
        subtitle="Marktentwicklungen, Best Practices aus echten Projekten sowie Webinare, Stammtische und Konferenzen im DACH-Raum."
      />
      <div className={styles.wrap}>
        <section className={styles.section}>
          <div className={styles.head}>
            <h2 className={styles.h2}>
              <CalendarDays size={18} /> Kommende Events
            </h2>
            <Tabs value={eventType} onValueChange={setEventType}>
              <TabsList>
                <TabsTrigger value="alle">Alle</TabsTrigger>
                <TabsTrigger value="webinar">Webinare</TabsTrigger>
                <TabsTrigger value="stammtisch">Stammtische</TabsTrigger>
                <TabsTrigger value="workshop">Workshops</TabsTrigger>
                <TabsTrigger value="konferenz">Konferenzen</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className={styles.events}>
            {events.isFetching && !events.data
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className={styles.skEvent} />)
              : shownEvents.map((e) => {
                  const d = new Date(e.startsAt);
                  const full = !!e.capacity && e.attendees >= e.capacity && !e.registered;
                  return (
                    <article key={e.id} className={styles.event}>
                      <div className={styles.date}>
                        <span className={styles.day}>{d.toLocaleDateString("de-DE", { day: "2-digit" })}</span>
                        <span>{d.toLocaleDateString("de-DE", { month: "short", year: "numeric" })}</span>
                        <span className={styles.hour}>{d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr</span>
                      </div>
                      <div className={styles.eventMain}>
                        <div className={styles.eventMeta}>
                          <Badge variant="outline">{sapCatalog.eventTypeLabels[e.type]}</Badge>
                          {e.module && <span className={styles.mono}>{e.module}</span>}
                        </div>
                        <h3>{e.title}</h3>
                        <p>{e.description}</p>
                        <div className={styles.eventFacts}>
                          <span>{e.isOnline ? <><Video size={14} /> Online</> : <><MapPin size={14} /> {e.city}</>}</span>
                          <span><Users size={14} /> {e.attendees}{e.capacity ? ` / ${e.capacity}` : ""} Teilnehmende</span>
                          <span>Veranstalter: {e.organizer}</span>
                        </div>
                      </div>
                      <div className={styles.eventAction}>
                        {loggedIn ? (
                          <Button
                            variant={e.registered ? "outline" : "primary"}
                            onClick={() => reg.mutate(e)}
                            disabled={reg.isPending || full}
                          >
                            {e.registered ? <><Check size={15} /> Angemeldet</> : full ? "Ausgebucht" : "Kostenlos anmelden"}
                          </Button>
                        ) : (
                          <Button asChild variant="outline">
                            <Link to="/login">Anmelden zum Teilnehmen</Link>
                          </Button>
                        )}
                      </div>
                    </article>
                  );
                })}
            {events.data && shownEvents.length === 0 && <p className={styles.muted}>Keine Events in dieser Kategorie.</p>}
          </div>
          <div className={styles.soon}>
            <Sparkles size={16} />
            <span>
              <strong>Demnächst verfügbar:</strong> Eigene Events veröffentlichen, Ticketing und Sponsoring für Stammtische.
            </span>
          </div>
        </section>

        <div className={styles.twoCol}>
          <section className={styles.section}>
            <h2 className={styles.h2}>
              <Newspaper size={18} /> SAP-News & Markt
            </h2>
            <div className={styles.list}>
              {news.data?.posts.map((p) => <PostCard key={p.id} post={p} />)}
              {news.isFetching && !news.data && <Skeleton className={styles.skPost} />}
            </div>
          </section>
          <section className={styles.section}>
            <h2 className={styles.h2}>
              <BookOpen size={18} /> Wissensdatenbank & Blogs
            </h2>
            <div className={styles.list}>
              {knowledge.data?.posts.map((p) => <PostCard key={p.id} post={p} />)}
              {knowledge.isFetching && !knowledge.data && <Skeleton className={styles.skPost} />}
            </div>
            <Button asChild variant="link">
              <Link to="/community">Alle Community-Beiträge →</Link>
            </Button>
          </section>
        </div>
      </div>
    </>
  );
}