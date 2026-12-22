import { createFileRoute } from "@tanstack/react-router";

type Msg = { role: "user" | "assistant"; content: string };

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as { messages?: Msg[] };
        const messages = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
        if (!messages.length) return new Response("Messages are required", { status: 400 });

        const key = process.env["LOVABLE_API_KEY"];
        if (!key) return new Response("AI is not configured", { status: 500 });

        let context = "";
        try {
          const url = process.env["SUPABASE_URL"];
          const anon = process.env["SUPABASE_PUBLISHABLE_KEY"];
          if (url && anon) {
            const res = await fetch(
              `${url}/rest/v1/projects?select=title,slug,short_description,technologies&status=eq.published&limit=40`,
              { headers: { apikey: anon } },
            );
            if (res.ok) {
              const rows = (await res.json()) as {
                title: string;
                slug: string;
                short_description: string | null;
                technologies: string[] | null;
              }[];
              context = rows
                .map(
                  (r) =>
                    `- ${r.title} (/projects/${r.slug}) [${(r.technologies ?? []).join(", ")}]: ${r.short_description ?? ""}`,
                )
                .join("\n");
            }
          }
        } catch {
          /* context is optional */
        }

        const system = `You are the assistant on Amir Sohail's portfolio website. Amir is a Full Stack Web Developer (React, Next.js, TypeScript, Tailwind, Node/Express, Supabase/PostgreSQL, MongoDB, WordPress/WooCommerce, AI integrations, React Native).
Answer questions about his skills, experience and projects. Be concise and friendly. Never invent clients, dates or statistics. If asked to hire or contact, point to the /contact page.
Published projects:\n${context || "(unavailable right now)"}`;

        const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
          body: JSON.stringify({
            model: "openai/gpt-6-astra",
            reasoning_effort: "low",
            messages: [{ role: "system", content: system }, ...messages],
          }),
        });

        if (!upstream.ok) {
          const text = await upstream.text();
          return new Response(text || "AI request failed", { status: upstream.status });
        }
        const data = (await upstream.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        return Response.json({ reply: data.choices?.[0]?.message?.content ?? "" });
      },
    },
  },
});
