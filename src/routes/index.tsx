import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Clock, ShieldCheck, Zap } from "lucide-react";
import { NAV } from "@/components/app/app-sidebar";
import { Disclaimer } from "@/components/app/disclaimer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — AI Workplace Productivity Assistant" },
      { name: "description", content: "Automate emails, meeting notes, planning and research with AI." },
      { property: "og:title", content: "Dashboard — AI Workplace Productivity Assistant" },
      { property: "og:description", content: "Automate emails, meeting notes, planning and research with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const DESCRIPTIONS: Record<string, string> = {
  "/email": "Draft polished emails with the right tone in seconds.",
  "/meetings": "Summaries, decisions and action items from raw notes.",
  "/planner": "Prioritize tasks and get a realistic schedule.",
  "/research": "Structured briefs with findings and next steps.",
  "/chat": "A conversational assistant for any work question.",
};

function Index() {
  const tools = NAV.filter((n) => n.url !== "/");
  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 md:p-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-primary p-8 text-primary-foreground shadow-glow md:p-12">
        <div className="max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium"><Sparkles className="h-3.5 w-3.5" /> AI Workplace Productivity Assistant</span>
          <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">Spend less time on busywork. More on what matters.</h1>
          <p className="text-primary-foreground/80 md:text-lg">Five AI tools to write, summarize, plan and research — every output is yours to review and edit.</p>
          <Link to="/email" className="inline-flex items-center gap-2 rounded-lg bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-background/90">Get started <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <Sparkles className="pointer-events-none absolute -right-6 -bottom-6 h-56 w-56 text-primary-foreground/10" />
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {[{ icon: Zap, t: "Structured prompts", d: "Each tool uses a tuned template for consistent results." }, { icon: Clock, t: "Editable outputs", d: "Refine any result before copying or saving it." }, { icon: ShieldCheck, t: "Responsible by design", d: "Clear guidance to review and verify AI content." }].map((f) => (
          <div key={f.t} className="flex gap-3 rounded-2xl border bg-card p-4 shadow-card">
            <f.icon className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0"><p className="text-sm font-semibold">{f.t}</p><p className="text-xs text-muted-foreground">{f.d}</p></div>
          </div>
        ))}
      </section>
      <section>
        <h2 className="mb-4 text-lg font-bold">Your AI tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => (
            <Link key={t.url} to={t.url} className="group rounded-2xl border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-accent text-accent-foreground transition group-hover:bg-gradient-primary group-hover:text-primary-foreground"><t.icon className="h-5 w-5" /></div>
              <p className="font-semibold">{t.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{DESCRIPTIONS[t.url]}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>
      <Disclaimer />
    </div>
  );
}
