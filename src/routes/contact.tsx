import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Github, Linkedin, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import { Section, Reveal } from "@/components/portfolio/Sections";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings } from "@/lib/queries";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Amir Sohail" },
      {
        name: "description",
        content: "Get in touch with Amir Sohail about full stack web development, WordPress or AI projects.",
      },
      { property: "og:title", content: "Contact — Amir Sohail" },
      { property: "og:description", content: "Send a message about your next web project." },
    ],
  }),
  component: Contact,
});

type Form = { name: string; email: string; subject: string; message: string };
const EMPTY: Form = { name: "", email: "", subject: "", message: "" };

function Contact() {
  const { data: settings } = useSiteSettings();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Form>>({});
  const [sent, setSent] = useState(false);

  const mutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("contact_messages").insert({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim() || null,
        message: form.message.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setSent(true);
      setForm(EMPTY);
      toast.success("Message sent — I'll reply soon.");
    },
    onError: () => toast.error("Your message couldn't be sent. Please try again."),
  });

  function validate() {
    const e: Partial<Form> = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email address.";
    if (form.message.trim().length < 10) e.message = "Please add a little more detail.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const set = (k: keyof Form) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: ev.target.value }));

  return (
    <Section
      eyebrow="Contact"
      title="Let's work together"
      description="Tell me about your project and I'll get back to you."
      className="pb-24"
    >
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <div className="space-y-4">
            {settings?.email && (
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-accent/60"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent">
                  <Mail className="size-4" />
                </span>
                <span className="text-sm">{settings.email}</span>
              </a>
            )}
            {settings?.linkedin_url && (
              <a
                href={settings.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-accent/60"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent">
                  <Linkedin className="size-4" />
                </span>
                <span className="text-sm">LinkedIn</span>
              </a>
            )}
            {settings?.github_url && (
              <a
                href={settings.github_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-accent/60"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-accent/12 text-accent">
                  <Github className="size-4" />
                </span>
                <span className="text-sm">GitHub</span>
              </a>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          {sent ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <h3 className="font-display text-lg font-extrabold">Thanks for reaching out</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Your message is in my inbox. I'll reply as soon as I can.
              </p>
              <Button variant="outline" className="mt-5 rounded-full" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form
              className="space-y-4 rounded-2xl border border-border bg-card p-6"
              onSubmit={(e) => {
                e.preventDefault();
                if (validate()) mutation.mutate();
              }}
              noValidate
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" value={form.name} onChange={set("name")} autoComplete="name" />
                  {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
                  {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" value={form.subject} onChange={set("subject")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" rows={6} value={form.message} onChange={set("message")} />
                {errors.message && <p className="text-xs text-destructive">{errors.message}</p>}
              </div>
              <Button type="submit" className="w-full rounded-full" disabled={mutation.isPending}>
                {mutation.isPending ? "Sending…" : (<>Send message <Send className="size-4" /></>)}
              </Button>
            </form>
          )}
        </Reveal>
      </div>
    </Section>
  );
}
