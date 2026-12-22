import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/portfolio/Hero";
import { Section } from "@/components/portfolio/Sections";
import { SkillsGrid } from "@/components/portfolio/SkillsGrid";
import { ExperienceTimeline } from "@/components/portfolio/Timeline";
import { ProjectCard, ProjectCardSkeleton } from "@/components/projects/ProjectCard";
import { Button } from "@/components/ui/button";
import { usePublishedProjects } from "@/lib/queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Amir Sohail — Full Stack Web Developer" },
      {
        name: "description",
        content:
          "Full stack web developer building fast, accessible products with React, Next.js, Node.js, Supabase and WordPress.",
      },
      { property: "og:title", content: "Amir Sohail — Full Stack Web Developer" },
      {
        property: "og:description",
        content: "Selected projects, skills and experience of full stack developer Amir Sohail.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { data, isLoading, isError } = usePublishedProjects();
  const featured = (data ?? []).filter((p) => p.featured).slice(0, 3);
  const list = featured.length ? featured : (data ?? []).slice(0, 3);

  return (
    <>
      <Hero />

      <Section
        eyebrow="Selected work"
        title="Featured projects"
        description="A few recent builds. Every project here is managed from the site's own admin area."
      >
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <ProjectCardSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <p className="text-sm text-destructive">Projects couldn't be loaded right now.</p>
        ) : list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No published projects yet.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} />
            ))}
          </div>
        )}

        <div className="mt-10">
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/projects">
              Browse all projects <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Section>

      <Section
        id="skills"
        eyebrow="Toolkit"
        title="Skills & technologies"
        description="The stack I reach for across front end, back end, data, WordPress, AI features and mobile."
      >
        <SkillsGrid />
      </Section>

      <Section eyebrow="Career" title="Experience">
        <ExperienceTimeline />
      </Section>

      <Section className="pb-24">
        <div className="glass relative overflow-hidden rounded-3xl border border-border p-8 text-center sm:p-14">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Have a project in mind?</h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            Tell me what you're building and I'll get back to you with a plan and a timeline.
          </p>
          <Button asChild size="lg" className="mt-7 rounded-full">
            <Link to="/contact">
              Start a conversation <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Section>
    </>
  );
}
