import React from "react";
import { useScrollReveal } from "../helpers/useScrollReveal";
import styles from "./Reveal.module.css";

// Fades content in when it scrolls into view.
export const Reveal = ({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section";
}) => {
  const ref = useScrollReveal();
  return (
    <Tag ref={ref} className={`${styles.reveal} ${className ?? ""}`}>
      {children}
    </Tag>
  );
};