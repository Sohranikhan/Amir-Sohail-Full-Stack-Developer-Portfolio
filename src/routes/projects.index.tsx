import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Section } from "@/components/portfolio/Sections";
import { ProjectCard, ProjectCardSkeleton } from "@/components/projects/ProjectCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories, usePublishedProjects } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "Projects — Amir Sohail" },
      {
        name: "description",
        content: "Web apps, e-commerce builds, WordPress sites and AI integrations by Amir Sohail.",
      },
      { property: "og:title", content: "Projects — Amir Sohail" },
      {
        property: "og:description",
        content: "Browse, search and filter the full project archive of Amir Sohail.",
      },
    ],
  }),
  component: ProjectsPage,
});

type Sort = "recent" | "oldest" | "title";

function ProjectsPage() {
  const { data: projects, isLoading, isError, refetch } = usePublishedProjects();
  const { data: categories } = useCategories();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [sort, setSort] = useState<Sort>("recent");

  const filtered = useMemo(() => {
    let list = [...(projects ?? [])];
    if (cat !== "all") list = list.filter((p) => p.categories?.slug === cat);
    const term = q.trim().toLowerCase();
    if (term) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(term) ||
          (p.short_description ?? "").toLowerCase().includes(term) ||
          p.technologies.some((t) => t.toLowerCase().includes(term)),
      );
    }
    list.sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      const da = new Date(a.created_at).getTime();
      const db = new Date(b.created_at).getTime();
      return sort === "oldest" ? da - db : db - da;
    });
    return list;
  }, [projects, cat, q, sort]);

  return (
    <Section eyebrow="Archive" title="Projects" description="Search by name, description or technology.">
      <div className="mb-8 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search projects…"
              aria-label="Search projects"
              className="rounded-full pl-9"
            />
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
            <SelectTrigger className="w-full rounded-full sm:w-44" aria-label="Sort projects">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="title">Title A–Z</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCat("all")}
            className={cn(
              "rounded-full border border-border px-3 py-1.5 text-xs transition-colors",
              cat === "all" ? "border-accent bg-accent/10 text-accent" : "text-muted-foreground hover:text-foreground",
            )}
          >
            All
          </button>
          {(categories ?? []).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.slug)}
              className={cn(
                "rounded-full border border-border px-3 py-1.5 text-xs transition-colors",
                cat === c.slug ? "border-accent bg-accent/10 text-accent" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-border p-10 text-center">
          <p className="text-sm text-muted-foreground">Projects couldn't be loaded.</p>
          <Button variant="outline" className="mt-4 rounded-full" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No projects match your filters yet.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}
        </div>
      )}
    </Section>
  );
}
