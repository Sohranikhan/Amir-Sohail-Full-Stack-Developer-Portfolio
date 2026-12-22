import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Project = Tables<"projects">;
export type Category = Tables<"categories">;
export type SiteSettings = Tables<"site_settings">;
export type ProjectImage = Tables<"project_images">;

export function useSiteSettings() {
  return useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").limit(1).maybeSingle();
      if (error) throw error;
      return data as SiteSettings | null;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data as Category[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function usePublishedProjects() {
  return useQuery({
    queryKey: ["projects", "published"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*, categories(id, name, slug, color)")
        .eq("status", "published")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as (Project & { categories: Pick<Category, "id" | "name" | "slug" | "color"> | null })[];
    },
  });
}

export function useProjectBySlug(slug: string) {
  return useQuery({
    queryKey: ["project", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*, categories(id, name, slug, color)")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const { data: images } = await supabase
        .from("project_images")
        .select("*")
        .eq("project_id", data.id)
        .order("sort_order", { ascending: true });
      return {
        ...(data as Project & { categories: Category | null }),
        images: (images ?? []) as ProjectImage[],
      };
    },
  });
}

export function useProjectLikes(projectId?: string, userId?: string | null) {
  return useQuery({
    queryKey: ["likes", projectId, userId],
    enabled: !!projectId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_likes")
        .select("user_id")
        .eq("project_id", projectId!);
      if (error) throw error;
      return {
        count: data?.length ?? 0,
        liked: !!userId && (data ?? []).some((r) => r.user_id === userId),
      };
    },
  });
}

export function useApprovedComments(projectId?: string) {
  return useQuery({
    queryKey: ["comments", projectId],
    enabled: !!projectId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_comments")
        .select("id, content, created_at, user_id")
        .eq("project_id", projectId!)
        .eq("approved", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}
