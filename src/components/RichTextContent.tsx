import { useMemo } from "react";
import DOMPurify from "dompurify";
import { cn } from "@/lib/utils";

export function sanitizeHtml(html: string) {
  if (typeof window === "undefined") return html;
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
}

export function RichTextContent({ html, className }: { html: string | null | undefined; className?: string }) {
  const safe = useMemo(() => sanitizeHtml(html ?? ""), [html]);
  if (!safe.trim()) return null;
  return <div className={cn("richtext", className)} dangerouslySetInnerHTML={{ __html: safe }} />;
}
