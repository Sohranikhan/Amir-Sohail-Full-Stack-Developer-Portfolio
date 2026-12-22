import { createFileRoute, Link } from "@tanstack/react-router";
import { Section, Reveal } from "@/components/portfolio/Sections";
import { SkillsGrid } from "@/components/portfolio/SkillsGrid";
import { EducationList, ExperienceTimeline } from "@/components/portfolio/Timeline";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Amir Sohail" },
      {
        name: "description",
        content:
          "Amir Sohail is a full stack web developer working with React, Next.js, TypeScript, Node.js, Supabase, WordPress and AI integrations.",
      },
      { property: "og:title", content: "About — Amir Sohail" },
      {
        property: "og:description",
        content: "Background, skills, experience and education of full stack developer Amir Sohail.",
      },
    ],
  }),
  component: About,
});

function About() {
  return (
    <>
      <Section eyebrow="About" title="Building for the web, end to end">
        <Reveal>
          <div className="max-w-3xl space-y-4 text-muted-foreground">
            <p>
              I'm Amir Sohail, a full stack web developer. I work across the whole product: interfaces in
              React.js, Next.js, JavaScript and TypeScript with Tailwind CSS, and back ends in Node.js and
              Express.js exposing REST APIs.
            </p>
            <p>
              On the data side I use Supabase, PostgreSQL and MongoDB. I also build and maintain WordPress and
              WooCommerce sites — custom themes, page builders, performance and SEO work — and I add AI
              integrations such as chatbots and assistants to existing products. For mobile, I build with React
              Native.
            </p>
            <p>
              I care about the details that users feel: fast loads, sensible structure, accessible components and
              interfaces that hold up on a small phone as well as a wide monitor.
            </p>
          </div>
        </Reveal>
      </Section>

      <Section eyebrow="Toolkit" title="Skills">
        <SkillsGrid />
      </Section>

      <Section eyebrow="Career" title="Experience">
        <ExperienceTimeline />
      </Section>

      <Section eyebrow="Study" title="Education" className="pb-24">
        <EducationList />
        <div className="mt-10">
          <Button asChild className="rounded-full">
            <Link to="/contact">Get in touch</Link>
          </Button>
        </div>
      </Section>
    </>
  );
}
