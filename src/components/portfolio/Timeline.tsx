import { Briefcase, GraduationCap } from "lucide-react";
import { EDUCATION, EXPERIENCE } from "@/lib/content";
import { Reveal } from "./Sections";

export function ExperienceTimeline() {
  return (
    <ol className="relative space-y-6 border-l border-border pl-6">
      {EXPERIENCE.map((job, i) => (
        <Reveal key={job.company} delay={i * 0.05}>
          <li className="relative">
            <span className="absolute -left-[31px] grid size-5 place-items-center rounded-full border border-border bg-background text-accent">
              <Briefcase className="size-2.5" />
            </span>
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-display text-base font-extrabold">{job.role}</h3>
              <p className="mt-0.5 text-sm text-accent">{job.company}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {job.stack.map((s) => (
                  <span key={s} className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </li>
        </Reveal>
      ))}
    </ol>
  );
}

export function EducationList() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {EDUCATION.map((e, i) => (
        <Reveal key={e.degree} delay={i * 0.05}>
          <div className="h-full rounded-2xl border border-border bg-card p-5">
            <span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent">
              <GraduationCap className="size-4" />
            </span>
            <h3 className="mt-4 font-display text-base font-extrabold">{e.degree}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{e.institute}</p>
            <p className="mt-1 font-mono text-xs text-accent">{e.period}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
