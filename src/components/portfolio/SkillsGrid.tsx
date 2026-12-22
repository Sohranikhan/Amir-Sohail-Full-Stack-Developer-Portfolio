import { Database, Globe, Layout, Server, Smartphone, Sparkles, type LucideIcon } from "lucide-react";
import { SKILL_GROUPS } from "@/lib/content";
import { Reveal } from "./Sections";

const ICONS: Record<string, LucideIcon> = {
  Layout,
  Server,
  Database,
  Globe,
  Sparkles,
  Smartphone,
};

export function SkillsGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {SKILL_GROUPS.map((group, i) => {
        const Icon = ICONS[group.icon] ?? Layout;
        return (
          <Reveal key={group.name} delay={i * 0.05}>
            <div className="h-full rounded-2xl border border-border bg-card p-5 transition-colors hover:border-accent/60">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent">
                  <Icon className="size-4" />
                </span>
                <h3 className="font-display text-base font-extrabold">{group.name}</h3>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
