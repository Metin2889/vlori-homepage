import { BloomFlower } from "./BloomFlower";
import styles from "./BrandMark.module.css";

// vlori wordmark: blooming cornflower + lowercase serif name with an amber "pollen" dot.
export const BrandMark = ({ inverted = false, className }: { inverted?: boolean; className?: string }) => (
  <span className={`${styles.mark} ${inverted ? styles.inverted : ""} ${className ?? ""}`}>
    <BloomFlower size={30} />
    <span className={styles.word}>
      vlori<span className={styles.dot} aria-hidden="true" />
    </span>
  </span>
);