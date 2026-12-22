import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Section({
  id,
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24", className)}>
      {(eyebrow || title) && (
        <Reveal className="mb-10 max-w-2xl">
          {eyebrow && (
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
          )}
          {title && <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">{title}</h2>}
          {description && <p className="mt-3 text-muted-foreground">{description}</p>}
        </Reveal>
      )}
      {children}
    </section>
  );
}
