import { Link } from "@tanstack/react-router";
import { Github, Linkedin, Mail } from "lucide-react";
import { useSiteSettings } from "@/lib/queries";

export function Footer() {
  const { data: settings } = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-base font-extrabold">Amir Sohail</p>
          <p className="mt-1 text-sm text-muted-foreground">Full Stack Web Developer</p>
        </div>

        <nav className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <Link to="/about" className="hover:text-foreground">About</Link>
          <Link to="/projects" className="hover:text-foreground">Projects</Link>
          <Link to="/contact" className="hover:text-foreground">Contact</Link>
        </nav>

        <div className="flex items-center gap-2">
          {settings?.github_url && (
            <a href={settings.github_url} target="_blank" rel="noreferrer" aria-label="GitHub"
              className="grid size-9 place-items-center rounded-full border border-border hover:border-accent hover:text-accent">
              <Github className="size-4" />
            </a>
          )}
          {settings?.linkedin_url && (
            <a href={settings.linkedin_url} target="_blank" rel="noreferrer" aria-label="LinkedIn"
              className="grid size-9 place-items-center rounded-full border border-border hover:border-accent hover:text-accent">
              <Linkedin className="size-4" />
            </a>
          )}
          {settings?.email && (
            <a href={`mailto:${settings.email}`} aria-label="Email"
              className="grid size-9 place-items-center rounded-full border border-border hover:border-accent hover:text-accent">
              <Mail className="size-4" />
            </a>
          )}
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {year} Amir Sohail. Built with React, TanStack Start and Lovable Cloud.
      </div>
    </footer>
  );
}
