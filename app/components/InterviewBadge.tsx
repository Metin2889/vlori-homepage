import { Mic } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip";
import styles from "./InterviewBadge.module.css";

/** Minimum KI-Fachinterview score for the public "Interview-geprüft" badge. */
export const INTERVIEW_BADGE_MIN = 70;

// Shows the "Interview-geprüft" badge with the interview score. Renders nothing below the threshold.
export const InterviewBadge = ({ score, className }: { score: number | null | undefined; className?: string }) => {
  if (score === null || score === undefined || score < INTERVIEW_BADGE_MIN) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={`${styles.badge} ${className ?? ""}`} tabIndex={0}>
          <Mic size={12} aria-hidden="true" />
          Interview-geprüft
          <span className={styles.score}>{score}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent>KI-Fachinterview mit {score} von 100 Punkten bestanden</TooltipContent>
    </Tooltip>
  );
};
