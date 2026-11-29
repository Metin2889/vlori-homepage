import { Link } from "react-router-dom";
import { MessageCircle, ThumbsUp } from "lucide-react";
import type { PostSummary } from "../endpoints/posts/list_GET.schema";
import { sapCatalog } from "../helpers/sapCatalog";
import { VerifiedBadge } from "./VerifiedBadge";
import styles from "./PostCard.module.css";

export const PostCard = ({ post, className }: { post: PostSummary; className?: string }) => (
  <article className={`${styles.card} ${className ?? ""}`}>
    <div className={styles.meta}>
      <span className={`${styles.type} ${styles[post.type] ?? ""}`}>{sapCatalog.postTypeLabels[post.type]}</span>
      {post.module && <span className={styles.module}>{post.module}</span>}
      <span className={styles.time}>{sapCatalog.timeAgo(post.createdAt)}</span>
    </div>
    <h3 className={styles.title}>
      <Link to={`/community/${post.id}`} className={styles.link}>
        {post.title}
      </Link>
    </h3>
    <p className={styles.excerpt}>{post.excerpt}</p>
    <div className={styles.foot}>
      <span className={styles.author}>
        <span className={styles.avatar}>{sapCatalog.initials(post.author.name)}</span>
        <span>
          <strong>
            {post.author.name} {post.author.verified && <VerifiedBadge />}
          </strong>
          {post.author.headline && <span className={styles.headline}>{post.author.headline}</span>}
        </span>
      </span>
      <span className={styles.stats}>
        <span><ThumbsUp size={14} /> {post.likes}</span>
        <span><MessageCircle size={14} /> {post.comments}</span>
      </span>
    </div>
  </article>
);