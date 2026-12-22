import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, Download, Github, Linkedin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/lib/queries";

const CODE_LINES = [
  "const amir = {",
  "  role: 'Full Stack Web Developer',",
  "  stack: ['React', 'Next.js', 'Node', 'Supabase'],",
  "  focus: ['web apps', 'WordPress', 'AI features'],",
  "  open: true,",
  "};",
];

export function Hero() {
  const { data: settings } = useSiteSettings();

  return (
    <section className="relative overflow-hidden">
      <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="tilt-float pointer-events-none absolute -right-24 -top-24 size-72 rounded-full blur-3xl opacity-25"
        style={{ background: "var(--accent)" }}
        aria-hidden
      />
      <div
        className="tilt-float pointer-events-none absolute -left-20 top-60 size-64 rounded-full blur-3xl opacity-20"
        style={{ background: "var(--accent-2)" }}
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {settings?.available !== false && (
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs text-muted-foreground">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              Available for freelance projects
            </span>
          )}

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            {settings?.hero_title || "Amir Sohail"}
          </h1>
          <p className="sheen mt-2 font-display text-2xl font-extrabold sm:text-3xl">
            Full Stack Web Developer
          </p>
          <p className="mt-5 max-w-xl text-muted-foreground">
            {settings?.hero_description ||
              "I build fast, accessible web products — from React and Next.js front ends to Node, Supabase and WordPress back ends, including AI-powered features."}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="group rounded-full">
              <Link to="/projects">
                View projects
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <Link to="/contact">Contact me</Link>
            </Button>
            {settings?.resume_url && (
              <Button asChild size="lg" variant="ghost" className="rounded-full">
                <a href={settings.resume_url} target="_blank" rel="noreferrer">
                  <Download className="size-4" /> Download resume
                </a>
              </Button>
            )}
          </div>

          <div className="mt-8 flex items-center gap-2">
            {settings?.github_url && (
              <a href={settings.github_url} target="_blank" rel="noreferrer" aria-label="GitHub"
                className="grid size-9 place-items-center rounded-full border border-border transition-colors hover:border-accent hover:text-accent">
                <Github className="size-4" />
              </a>
            )}
            {settings?.linkedin_url && (
              <a href={settings.linkedin_url} target="_blank" rel="noreferrer" aria-label="LinkedIn"
                className="grid size-9 place-items-center rounded-full border border-border transition-colors hover:border-accent hover:text-accent">
                <Linkedin className="size-4" />
              </a>
            )}
            {settings?.email && (
              <a href={`mailto:${settings.email}`} aria-label="Email"
                className="grid size-9 place-items-center rounded-full border border-border transition-colors hover:border-accent hover:text-accent">
                <Mail className="size-4" />
              </a>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="glass rounded-2xl border border-border p-1 shadow-2xl"
        >
          <div className="flex items-center gap-1.5 px-3 py-2">
            <span className="size-2.5 rounded-full bg-destructive/70" />
            <span className="size-2.5 rounded-full bg-accent-2/70" />
            <span className="size-2.5 rounded-full bg-accent/70" />
            <span className="ml-2 font-mono text-[11px] text-muted-foreground">developer.ts</span>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-background/60 p-4 font-mono text-[12.5px] leading-6 sm:text-[13px]">
            <code>
              {CODE_LINES.map((line, i) => (
                <motion.span
                  key={line}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="block text-muted-foreground"
                >
                  <span className="mr-4 select-none text-muted-foreground/40">{i + 1}</span>
                  {line}
                </motion.span>
              ))}
            </code>
          </pre>
        </motion.div>
      </div>
    </section>
  );
}
