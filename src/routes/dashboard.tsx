import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin, useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaImage } from "@/components/Media";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Your dashboard — Amir Sohail" },
      { name: "description", content: "Manage your profile and the projects you liked." },
      { property: "og:title", content: "Your dashboard — Amir Sohail" },
      { property: "og:description", content: "Manage your profile and liked projects." },
    ],
  }),
  component: Dashboard,
});

type ProfileForm = {
  name: string;
  bio: string;
  location: string;
  website: string;
  github: string;
  linkedin: string;
};

const empty: ProfileForm = { name: "", bio: "", location: "", website: "", github: "", linkedin: "" };

function Dashboard() {
  const { session, user, loading } = useSession();
  const navigate = useNavigate();
  const { data: isAdmin } = useIsAdmin(user?.id);
  const [form, setForm] = useState<ProfileForm>(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/auth" });
  }, [loading, session, navigate]);

  const profile = useQuery({
    queryKey: ["my-profile", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).maybeSingle();
      return data;
    },
  });

  useEffect(() => {
    if (profile.data) {
      setForm({
        name: profile.data.name ?? "",
        bio: profile.data.bio ?? "",
        location: profile.data.location ?? "",
        website: profile.data.website ?? "",
        github: profile.data.github ?? "",
        linkedin: profile.data.linkedin ?? "",
      });
    }
  }, [profile.data]);

  const likes = useQuery({
    queryKey: ["my-likes", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await supabase
        .from("project_likes")
        .select("project_id, projects(id, title, slug, cover_image, short_description)")
        .eq("user_id", user!.id);
      return (data ?? []).map((r) => r.projects).filter(Boolean) as {
        id: string;
        title: string;
        slug: string;
        cover_image: string | null;
        short_description: string | null;
      }[];
    },
  });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ user_id: user.id, email: user.email ?? null, ...form }, { onConflict: "user_id" });
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Profile saved");
  }

  if (loading || !session) {
    return <div className="px-4 py-24 text-center text-sm text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your dashboard</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <Button asChild variant="outline">
              <Link to="/admin">Admin area</Link>
            </Button>
          )}
          <Button
            variant="outline"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/" });
            }}
          >
            Sign out
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <form onSubmit={save} className="glass space-y-4 rounded-2xl border border-border p-6">
          <h2 className="text-lg font-semibold">Profile</h2>
          {(
            [
              ["name", "Name"],
              ["location", "Location"],
              ["website", "Website"],
              ["github", "GitHub"],
              ["linkedin", "LinkedIn"],
            ] as [keyof ProfileForm, string][]
          ).map(([key, label]) => (
            <div key={key} className="space-y-1.5">
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}
          <div className="space-y-1.5">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save profile"}
          </Button>
        </form>

        <div className="glass rounded-2xl border border-border p-6">
          <h2 className="text-lg font-semibold">Liked projects</h2>
          {likes.isLoading ? (
            <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
          ) : likes.data?.length ? (
            <ul className="mt-4 space-y-3">
              {likes.data.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/projects/$slug"
                    params={{ slug: p.slug }}
                    className="flex items-center gap-3 rounded-lg border border-border p-2 transition-colors hover:bg-secondary"
                  >
                    <MediaImage path={p.cover_image} alt={p.title} className="h-12 w-16 shrink-0 rounded" />
                    <span className="text-sm font-medium">{p.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              You haven't liked any project yet. <Link to="/projects" className="text-primary hover:underline">Browse work</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
