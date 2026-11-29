import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, ThumbsUp, MessageCircle, Link2 } from "lucide-react";
import { getPostDetail } from "../endpoints/posts/detail_GET.schema";
import { postLike } from "../endpoints/posts/like_POST.schema";
import { postComment } from "../endpoints/posts/comment_POST.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { useAuth } from "../helpers/useAuth";
import { Button } from "../components/Button";
import { Textarea } from "../components/Textarea";
import { Skeleton } from "../components/Skeleton";
import { ModuleTags } from "../components/ModuleTags";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { ReportButton } from "../components/ReportButton";
import styles from "./community.$postId.module.css";

export default function PostDetailPage() {
  const { postId } = useParams();
  const id = Number(postId);
  const { authState } = useAuth();
  const user = authState.type === "authenticated" ? authState.user : null;
  const qc = useQueryClient();
  const [comment, setComment] = useState("");

  const { data, error } = useQuery({
    queryKey: ["posts", "detail", id, user?.id ?? 0],
    queryFn: () => getPostDetail({ id }),
  });

  const like = useMutation({
    mutationFn: () => postLike({ postId: id, liked: !data?.liked }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
    onError: (e) => toast.error(e.message),
  });
  const send = useMutation({
    mutationFn: () => postComment({ postId: id, body: comment }),
    onSuccess: () => {
      setComment("");
      toast.success("Antwort veröffentlicht");
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (e) => toast.error(e.message),
  });

  if (error) return <p className={styles.error}>{error.message}</p>;
  if (!data)
    return (
      <div className={styles.wrap}>
        <Skeleton className={styles.sk} />
      </div>
    );
  const p = data.post;

  return (
    <>
      <Helmet>
        <title>{p.title} – Community – vlori</title>
      </Helmet>
      <div className={styles.wrap}>
        <Link to={p.type === "news" ? "/wissen" : "/community"} className={styles.back}>
          <ArrowLeft size={15} /> {p.type === "news" ? "Wissen & News" : "Community"}
        </Link>
        <article className={styles.article}>
          <div className={styles.meta}>
            <span className={styles.type}>{sapCatalog.postTypeLabels[p.type]}</span>
            {p.module && (
              <Link to={`/community?gruppe=${encodeURIComponent(p.module)}`} className={styles.module}>
                Fachgruppe {p.module}
              </Link>
            )}
            <span className={styles.time}>{sapCatalog.formatDate(p.createdAt)}</span>
          </div>
          <h1 className={styles.title}>{p.title}</h1>
          <Link to={p.author.link} className={styles.author}>
            <span className={styles.avatar}>{sapCatalog.initials(p.author.name)}</span>
            <span>
              <strong>
                {p.author.name} {p.author.verified && <VerifiedBadge />}
              </strong>
              <span className={styles.sub}>{p.author.subtitle}</span>
            </span>
          </Link>
          <div className={styles.body}>{p.body}</div>
          {p.tags.length > 0 && <ModuleTags items={p.tags} variant="plain" />}
          <div className={styles.actions}>
            <Button
              variant={data.liked ? "primary" : "outline"}
              size="sm"
              onClick={() => (user ? like.mutate() : toast.info("Bitte melden Sie sich an, um Beiträge zu bewerten."))}
              disabled={like.isPending}
            >
              <ThumbsUp size={15} /> Hilfreich · {p.likes}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                await navigator.clipboard.writeText(window.location.href);
                toast.success("Link kopiert");
              }}
            >
              <Link2 size={15} /> Link kopieren
            </Button>
            <ReportButton targetType="beitrag" targetId={p.id} />
          </div>
        </article>

        <section className={styles.comments} aria-label="Antworten">
          <h2 className={styles.h2}>
            <MessageCircle size={17} /> {data.comments.length} {data.comments.length === 1 ? "Antwort" : "Antworten"}
          </h2>
          <ul className={styles.list}>
            {data.comments.map((c) => (
              <li key={c.id} className={styles.comment}>
                <span className={styles.avatarSm}>{sapCatalog.initials(c.author.name)}</span>
                <div className={styles.commentMain}>
                  <div className={styles.commentHead}>
                    <Link to={c.author.link}>{c.author.name}</Link>
                    <span className={styles.sub}>{c.author.subtitle}</span>
                    <span className={styles.time}>{sapCatalog.timeAgo(c.createdAt)}</span>
                  </div>
                  <p>{c.body}</p>
                </div>
              </li>
            ))}
          </ul>
          {user ? (
            <form
              className={styles.form}
              onSubmit={(e) => {
                e.preventDefault();
                send.mutate();
              }}
            >
              <Textarea
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ihre Antwort – fachlich und respektvoll"
                aria-label="Antwort schreiben"
              />
              <Button type="submit" disabled={comment.trim().length < 2 || send.isPending}>
                Antwort veröffentlichen
              </Button>
            </form>
          ) : (
            <p className={styles.login}>
              <Link to="/login">Melden Sie sich an</Link>, um zu antworten.
            </p>
          )}
        </section>
      </div>
    </>
  );
}