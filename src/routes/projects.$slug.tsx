import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowLeft, ExternalLink, Github, Heart, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Section, Reveal } from "@/components/portfolio/Sections";
import { MediaImage } from "@/components/Media";
import { RichTextContent } from "@/components/RichTextContent";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";
import {
  useApprovedComments,
  useProjectBySlug,
  useProjectLikes,
  usePublishedProjects,
} from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projects/$slug")({
  head: ({ params }) => {
    const name = params.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return {
      meta: [
        { title: `${name} — Project by Amir Sohail` },
        { name: "description", content: `${name}: a project built by full stack developer Amir Sohail.` },
        { property: "og:title", content: `${name} — Project by Amir Sohail` },
        { property: "og:description", content: `Case study and details for ${name}.` },
      ],
    };
  },
  component: ProjectDetail,
});

function LikeButton({ projectId }: { projectId: string }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const { data } = useProjectLikes(projectId, user?.id);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("auth");
      if (data?.liked) {
        const { error } = await supabase
          .from("project_likes")
          .delete()
          .eq("project_id", projectId)
          .eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("project_likes")
          .insert({ project_id: projectId, user_id: user.id });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["likes", projectId] }),
    onError: (e: Error) =>
      toast.error(e.message === "auth" ? "Sign in to like this project" : "Couldn't update your like"),
  });

  return (
    <Button
      variant="outline"
      className="rounded-full"
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
      aria-pressed={!!data?.liked}
    >
      <motion.span whileTap={{ scale: 1.35 }} className="inline-flex">
        <Heart className={cn("size-4", data?.liked && "fill-accent text-accent")} />
      </motion.span>
      {data?.count ?? 0}
    </Button>
  );
}

function Comments({ projectId }: { projectId: string }) {
  const { user } = useSession();
  const { data: comments, isLoading } = useApprovedComments(projectId);
  const [content, setContent] = useState("");
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      const text = content.trim();
      if (text.length < 3) throw new Error("Please write a little more.");
      if (text.length > 1000) throw new Error("Comments are limited to 1000 characters.");
      const { error } = await supabase
        .from("project_comments")
        .insert({ project_id: projectId, user_id: user!.id, content: text });
      if (error) throw error;
    },
    onSuccess: () => {
      setContent("");
      toast.success("Comment submitted — it appears once approved.");
      qc.invalidateQueries({ queryKey: ["comments", projectId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="mt-10">
      <h3 className="flex items-center gap-2 font-display text-lg font-extrabold">
        <MessageSquare className="size-4 text-accent" /> Comments
      </h3>

      {user ? (
        <div className="mt-4 space-y-3">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts…"
            rows={3}
          />
          <Button
            className="rounded-full"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || !content.trim()}
          >
            {mutation.isPending ? "Posting…" : "Post comment"}
          </Button>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          <Link to="/auth" className="text-accent hover:underline">
            Sign in
          </Link>{" "}
          to leave a comment.
        </p>
      )}

      <div className="mt-6 space-y-3">
        {isLoading ? (
          <div className="h-16 animate-pulse rounded-xl bg-secondary" />
        ) : (comments ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          (comments ?? []).map((c) => (
            <div key={c.id} className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm">{c.content}</p>
              <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                {new Date(c.created_at).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ProjectDetail() {
  const { slug } = Route.useParams();
  const { data: project, isLoading, isError } = useProjectBySlug(slug);
  const { data: all } = usePublishedProjects();

  if (isLoading) {
    return (
      <Section>
        <div className="h-8 w-56 animate-pulse rounded bg-secondary" />
        <div className="mt-6 aspect-[16/8] w-full animate-pulse rounded-2xl bg-secondary" />
      </Section>
    );
  }

  if (isError || !project) {
    return (
      <Section title="Project not found" description="This project may have been unpublished or moved.">
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/projects">Back to projects</Link>
        </Button>
      </Section>
    );
  }

  const related = (all ?? [])
    .filter((p) => p.id !== project.id && p.category_id === project.category_id)
    .slice(0, 3);

  return (
    <>
      <Section className="pb-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> All projects
        </Link>

        <Reveal className="mt-6">
          {project.categories?.name && (
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              {project.categories.name}
            </p>
          )}
          <h1 className="mt-3 text-3xl font-extrabold sm:text-5xl">{project.title}</h1>
          {project.short_description && (
            <p className="mt-4 max-w-2xl text-muted-foreground">{project.short_description}</p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.live_url && (
              <Button asChild className="rounded-full">
                <a href={project.live_url} target="_blank" rel="noreferrer">
                  Live demo <ExternalLink className="size-4" />
                </a>
              </Button>
            )}
            {project.github_url && (
              <Button asChild variant="outline" className="rounded-full">
                <a href={project.github_url} target="_blank" rel="noreferrer">
                  <Github className="size-4" /> Source
                </a>
              </Button>
            )}
            <LikeButton projectId={project.id} />
          </div>

          {project.technologies.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-1.5">
              {project.technologies.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal className="mt-10">
          <MediaImage
            path={project.cover_image}
            alt={project.title}
            className="aspect-[16/9] w-full rounded-2xl border border-border"
          />
        </Reveal>

        <Reveal className="mt-10">
          <RichTextContent html={project.description_html} />
        </Reveal>

        {project.images.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {project.images.map((img) => (
              <MediaImage
                key={img.id}
                path={img.image_url}
                alt={img.alt_text ?? project.title}
                className="aspect-[16/10] w-full rounded-2xl border border-border"
              />
            ))}
          </div>
        )}

        <p className="mt-8 font-mono text-xs text-muted-foreground">
          Published {new Date(project.created_at).toLocaleDateString()}
        </p>

        <Comments projectId={project.id} />
      </Section>

      {related.length > 0 && (
        <Section eyebrow="More work" title="Related projects" className="pb-24">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
