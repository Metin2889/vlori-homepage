import { BadgeCheck } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip";
import styles from "./VerifiedBadge.module.css";

export const VerifiedBadge = ({ kind = "profil", className }: { kind?: "profil" | "unternehmen"; className?: string }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <span className={`${styles.badge} ${className ?? ""}`} tabIndex={0}>
        <BadgeCheck size={15} aria-hidden="true" />
        <span className={styles.sr}>Verifiziert</span>
      </span>
    </TooltipTrigger>
    <TooltipContent>
      {kind === "unternehmen" ? "Verifiziertes Unternehmen (Handelsregister geprüft)" : "Verifiziertes Profil (Identität & Zertifikate geprüft)"}
    </TooltipContent>
  </Tooltip>
);