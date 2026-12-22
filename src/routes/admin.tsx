import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin, useSession } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MediaImage } from "@/components/Media";
import { uploadMedia, slugify } from "@/lib/media";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Amir Sohail" },
      { name: "description", content: "Manage projects, categories, comments and site settings." },
      { property: "og:title", content: "Admin — Amir Sohail" },
      { property: "og:description", content: "Portfolio content management." },
    ],
  }),
  component: AdminPage,
});

type Project = Tables<"projects">;
type Category = Tables<"categories">;
const SETTINGS_FIELDS = [
  "site_name",
  "site_description",
  "hero_title",
  "hero_description",
  "github_url",
  "linkedin_url",
  "email",
  "resume_url",
  "avatar_url",
] as const;
type SettingsForm = Record<(typeof SETTINGS_FIELDS)[number], string>;
const EMPTY_SETTINGS_FORM: SettingsForm = {
  site_name: "",
  site_description: "",
  hero_title: "",
  hero_description: "",
  github_url: "",
  linkedin_url: "",
  email: "",
  resume_url: "",
  avatar_url: "",
};

function AdminPage() {
  const { session, user, loading } = useSession();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin(user?.id);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/auth" });
  }, [loading, session, navigate]);

  if (loading || adminLoading || !session) {
    return <div className="px-4 py-24 text-center text-sm text-muted-foreground">Loading…</div>;
  }
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This account doesn't have admin access.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Admin</h1>
      <Overview />
      <Tabs defaultValue="projects" className="mt-8">
        <TabsList>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="projects"><ProjectsAdmin /></TabsContent>
        <TabsContent value="categories"><CategoriesAdmin /></TabsContent>
        <TabsContent value="comments"><CommentsAdmin /></TabsContent>
        <TabsContent value="messages"><MessagesAdmin /></TabsContent>
        <TabsContent value="settings"><SettingsAdmin /></TabsContent>
      </Tabs>
    </div>
  );
}

function Overview() {
  const { data } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const count = async (t: "projects" | "categories" | "project_comments" | "project_likes") =>
        (await supabase.from(t).select("id", { count: "exact", head: true })).count ?? 0;
      const featured =
        (await supabase.from("projects").select("id", { count: "exact", head: true }).eq("featured", true))
          .count ?? 0;
      return {
        projects: await count("projects"),
        featured,
        categories: await count("categories"),
        comments: await count("project_comments"),
        likes: await count("project_likes"),
      };
    },
  });
  const cards = [
    ["Projects", data?.projects],
    ["Featured", data?.featured],
    ["Categories", data?.categories],
    ["Comments", data?.comments],
    ["Likes", data?.likes],
  ] as const;
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map(([label, value]) => (
        <div key={label} className="glass rounded-xl border border-border p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold">{value ?? "—"}</p>
        </div>
      ))}
    </div>
  );
}

const blank = {
  title: "",
  slug: "",
  short_description: "",
  description_html: "",
  cover_image: "",
  technologies: "",
  live_url: "",
  github_url: "",
  featured: false,
  status: "draft",
  sort_order: 0,
  category_id: "",
};
type Draft = typeof blank;

function ProjectsAdmin() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [q, setQ] = useState("");

  const projects = useQuery({
    queryKey: ["admin-projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Project[];
    },
  });
  const cats = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("*").order("name");
      return (data ?? []) as Category[];
    },
  });

  const save = useMutation({
    mutationFn: async (d: Draft) => {
      const payload = {
        title: d.title,
        slug: d.slug || slugify(d.title),
        short_description: d.short_description || null,
        description_html: d.description_html || null,
        cover_image: d.cover_image || null,
        technologies: d.technologies
          ? d.technologies.split(",").map((t) => t.trim()).filter(Boolean)
          : [],
        live_url: d.live_url || null,
        github_url: d.github_url || null,
        featured: d.featured,
        status: d.status,
        sort_order: Number(d.sort_order) || 0,
        category_id: d.category_id || null,
      };
      const res = editingId
        ? await supabase.from("projects").update(payload).eq("id", editingId)
        : await supabase.from("projects").insert(payload);
      if (res.error) throw res.error;
    },
    onSuccess: () => {
      toast.success("Project saved");
      setEditing(null);
      setEditingId(null);
      qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Project deleted");
      qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function edit(p: Project) {
    setEditingId(p.id);
    setEditing({
      title: p.title,
      slug: p.slug,
      short_description: p.short_description ?? "",
      description_html: p.description_html ?? "",
      cover_image: p.cover_image ?? "",
      technologies: (p.technologies ?? []).join(", "),
      live_url: p.live_url ?? "",
      github_url: p.github_url ?? "",
      featured: p.featured,
      status: p.status,
      sort_order: p.sort_order,
      category_id: p.category_id ?? "",
    });
  }

  const list = (projects.data ?? []).filter((p) =>
    p.title.toLowerCase().includes(q.toLowerCase()),
  );

  if (editing) {
    const d = editing;
    const set = (patch: Partial<Draft>) => setEditing({ ...d, ...patch });
    return (
      <form
        className="glass mt-6 space-y-4 rounded-2xl border border-border p-6"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(d);
        }}
      >
        <h2 className="text-lg font-semibold">{editingId ? "Edit project" : "New project"}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input value={d.title} onChange={(e) => set({ title: e.target.value })} required />
          </div>
          <div className="space-y-1.5">
            <Label>Slug</Label>
            <Input
              value={d.slug}
              placeholder={slugify(d.title)}
              onChange={(e) => set({ slug: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={d.category_id}
              onChange={(e) => set({ category_id: e.target.value })}
            >
              <option value="">None</option>
              {(cats.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Status</Label>
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={d.status}
              onChange={(e) => set({ status: e.target.value })}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Live URL</Label>
            <Input value={d.live_url} onChange={(e) => set({ live_url: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>GitHub URL</Label>
            <Input value={d.github_url} onChange={(e) => set({ github_url: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Technologies (comma separated)</Label>
            <Input value={d.technologies} onChange={(e) => set({ technologies: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label>Sort order</Label>
            <Input
              type="number"
              value={d.sort_order}
              onChange={(e) => set({ sort_order: Number(e.target.value) })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Short description</Label>
          <Textarea
            rows={2}
            value={d.short_description}
            onChange={(e) => set({ short_description: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Full description (HTML)</Label>
          <Textarea
            rows={8}
            className="font-mono text-xs"
            value={d.description_html}
            onChange={(e) => set({ description_html: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Cover image</Label>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              value={d.cover_image}
              placeholder="Image URL or upload"
              onChange={(e) => set({ cover_image: e.target.value })}
            />
            <input
              type="file"
              accept="image/*"
              className="text-xs"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploading(true);
                try {
                  const path = await uploadMedia("projects", file);
                  set({ cover_image: typeof path === "string" ? path : String(path) });
                  toast.success("Image uploaded");
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Upload failed");
                } finally {
                  setUploading(false);
                }
              }}
            />
            {uploading && <span className="text-xs text-muted-foreground">Uploading…</span>}
          </div>
          {d.cover_image && (
            <MediaImage path={d.cover_image} alt="Cover preview" className="mt-2 h-32 w-52 rounded-lg" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={d.featured} onCheckedChange={(v) => set({ featured: v })} id="feat" />
          <Label htmlFor="feat">Featured</Label>
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save project"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setEditing(null);
              setEditingId(null);
            }}
          >
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search projects…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
        />
        <Button onClick={() => { setEditingId(null); setEditing({ ...blank }); }}>
          <Plus className="mr-1 h-4 w-4" /> New project
        </Button>
      </div>
      {projects.isLoading ? (
        <p className="mt-6 text-sm text-muted-foreground">Loading projects…</p>
      ) : list.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No projects yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-xl border border-border">
          {list.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3">
              <MediaImage path={p.cover_image} alt={p.title} className="h-12 w-20 shrink-0 rounded" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.title}</p>
                <p className="text-xs text-muted-foreground">
                  {p.status}
                  {p.featured ? " · featured" : ""}
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={() => edit(p)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (confirm(`Delete "${p.title}"?`)) remove.mutate(p.id);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CategoriesAdmin() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const cats = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("*").order("sort_order").order("name");
      return (data ?? []) as Category[];
    },
  });

  async function add() {
    if (!name.trim()) return;
    const { error } = await supabase.from("categories").insert({ name: name.trim(), slug: slugify(name) });
    if (error) toast.error(error.message);
    else {
      setName("");
      toast.success("Category added");
      qc.invalidateQueries();
    }
  }

  return (
    <div className="mt-6 max-w-xl">
      <div className="flex gap-2">
        <Input placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button onClick={add}>Add</Button>
      </div>
      <ul className="mt-6 divide-y divide-border rounded-xl border border-border">
        {(cats.data ?? []).map((c) => (
          <li key={c.id} className="flex items-center gap-3 p-3">
            <Input
              defaultValue={c.name}
              className="h-9"
              onBlur={async (e) => {
                const v = e.target.value.trim();
                if (!v || v === c.name) return;
                const { error } = await supabase
                  .from("categories")
                  .update({ name: v, slug: slugify(v) })
                  .eq("id", c.id);
                if (error) toast.error(error.message);
                else qc.invalidateQueries();
              }}
            />
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                if (!confirm(`Delete "${c.name}"? Projects keep existing without a category.`)) return;
                const { error } = await supabase.from("categories").delete().eq("id", c.id);
                if (error) toast.error(error.message);
                else qc.invalidateQueries();
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CommentsAdmin() {
  const qc = useQueryClient();
  const comments = useQuery({
    queryKey: ["admin-comments"],
    queryFn: async () => {
      const { data } = await supabase
        .from("project_comments")
        .select("*, projects(title)")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  if (comments.isLoading) return <p className="mt-6 text-sm text-muted-foreground">Loading…</p>;
  if (!comments.data?.length)
    return <p className="mt-6 text-sm text-muted-foreground">No comments yet.</p>;

  return (
    <ul className="mt-6 divide-y divide-border rounded-xl border border-border">
      {comments.data.map((c) => (
        <li key={c.id} className="space-y-2 p-4">
          <p className="text-xs text-muted-foreground">
            {(c.projects as { title?: string } | null)?.title ?? "Project"} ·{" "}
            {new Date(c.created_at).toLocaleDateString()} · {c.approved ? "approved" : "pending"}
          </p>
          <p className="text-sm">{c.content}</p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await supabase.from("project_comments").update({ approved: !c.approved }).eq("id", c.id);
                qc.invalidateQueries();
              }}
            >
              {c.approved ? "Unapprove" : "Approve"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await supabase.from("project_comments").delete().eq("id", c.id);
                qc.invalidateQueries();
              }}
            >
              Delete
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function MessagesAdmin() {
  const qc = useQueryClient();
  const msgs = useQuery({
    queryKey: ["admin-messages"],
    queryFn: async () => {
      const { data } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  if (msgs.isLoading) return <p className="mt-6 text-sm text-muted-foreground">Loading…</p>;
  if (!msgs.data?.length) return <p className="mt-6 text-sm text-muted-foreground">No messages yet.</p>;
  return (
    <ul className="mt-6 divide-y divide-border rounded-xl border border-border">
      {msgs.data.map((m) => (
        <li key={m.id} className="space-y-1 p-4">
          <p className="text-sm font-medium">
            {m.name} · <span className="text-muted-foreground">{m.email}</span>
          </p>
          {m.subject && <p className="text-xs text-muted-foreground">{m.subject}</p>}
          <p className="text-sm">{m.message}</p>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              await supabase.from("contact_messages").update({ read: !m.read }).eq("id", m.id);
              qc.invalidateQueries();
            }}
          >
            Mark as {m.read ? "unread" : "read"}
          </Button>
        </li>
      ))}
    </ul>
  );
}

function SettingsAdmin() {
  const qc = useQueryClient();
  const [form, setForm] = useState<SettingsForm>(EMPTY_SETTINGS_FORM);
  const settings = useQuery({
    queryKey: ["admin-settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).maybeSingle();
      return data;
    },
  });

  useEffect(() => {
    if (settings.data) {
      const s = settings.data as Record<string, unknown>;
      setForm(
        Object.fromEntries(
          SETTINGS_FIELDS.map((key) => {
            const value = s[key];
            return [key, typeof value === "string" ? value : ""];
          }),
        ) as SettingsForm,
      );
    }
  }, [settings.data]);

  if (settings.isLoading) return <p className="mt-6 text-sm text-muted-foreground">Loading…</p>;

  return (
    <form
      className="glass mt-6 max-w-2xl space-y-4 rounded-2xl border border-border p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const id = (settings.data as { id?: string } | null)?.id;
        const res = id
          ? await supabase.from("site_settings").update(form).eq("id", id)
          : await supabase.from("site_settings").insert(form);
        if (res.error) toast.error(res.error.message);
        else {
          toast.success("Settings saved");
          qc.invalidateQueries();
        }
      }}
    >
      {SETTINGS_FIELDS.map((k) => (
        <div key={k} className="space-y-1.5">
          <Label htmlFor={k} className="capitalize">{k.replace(/_/g, " ")}</Label>
          {k.includes("description") ? (
            <Textarea
              id={k}
              rows={3}
              value={form[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            />
          ) : (
            <Input
              id={k}
              value={form[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
            />
          )}
        </div>
      ))}
      <Button type="submit">Save settings</Button>
    </form>
  );
}
