import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { MediaImage } from "@/components/Media";
import { Badge } from "@/components/ui/badge";
import type { Category, Project } from "@/lib/queries";

export type ProjectWithCategory = Project & {
  categories?: Pick<Category, "id" | "name" | "slug" | "color"> | null;
};

export function ProjectCard({ project, index = 0 }: { project: ProjectWithCategory; index?: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.05 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-xl"
    >
      <Link
        to="/projects/$slug"
        params={{ slug: project.slug }}
        className="absolute inset-0 z-10"
        aria-label={`View ${project.title}`}
      />
      <MediaImage
        path={project.cover_image}
        alt={project.title}
        className="aspect-[16/10] w-full"
        imgClassName="transition-transform duration-500 group-hover:scale-105"
      />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2">
          {project.categories?.name ? (
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
              {project.categories.name}
            </span>
          ) : (
            <span />
          )}
          {project.featured && <Badge variant="secondary" className="text-[10px]">Featured</Badge>}
        </div>

        <h3 className="font-display text-lg font-extrabold leading-snug">{project.title}</h3>
        {project.short_description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{project.short_description}</p>
        )}

        {project.technologies?.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {project.technologies.slice(0, 4).map((t) => (
              <span key={t} className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                {t}
              </span>
            ))}
            {project.technologies.length > 4 && (
              <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                +{project.technologies.length - 4}
              </span>
            )}
          </div>
        )}

        <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent">
          View project
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </motion.article>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="aspect-[16/10] w-full animate-pulse bg-secondary" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-20 animate-pulse rounded bg-secondary" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-secondary" />
        <div className="h-4 w-full animate-pulse rounded bg-secondary" />
      </div>
    </div>
  );
}
