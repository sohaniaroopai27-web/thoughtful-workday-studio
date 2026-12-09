import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToolPage } from "@/components/app/tool-page";
import { Field, selectCls } from "@/components/app/field";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant — AspenAI" },
      { name: "description", content: "Get structured research briefs on any business topic." },
      { property: "og:title", content: "AI Research Assistant — AspenAI" },
      { property: "og:description", content: "Get structured research briefs on any business topic." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResearchPage,
});

function ResearchPage() {
  const [question, setQuestion] = useState("");
  const [context, setContext] = useState("");
  const [depth, setDepth] = useState("Standard brief");
  const [audience, setAudience] = useState("");
  return (
    <ToolPage
      tool="research"
      title="AI Research Assistant"
      description="Ask a question and receive a structured brief with findings and next steps."
      icon={<Search />}
      canSubmit={question.trim().length > 0}
      onLoadSample={() => { setQuestion("What are best practices for keeping a hybrid workforce productive during load-shedding in South Africa?"); setContext("Mid-sized financial services firm, 250 staff across Johannesburg and Cape Town, monthly backup-power budget of R60,000."); setAudience("Executive committee"); setDepth("Standard brief"); }}
      historyTitle={() => `Research: ${question.slice(0, 60) || "Brief"}`}
      buildPrompt={() => `RESEARCH QUESTION: ${question}\nCONTEXT: ${context || "None"}\nAUDIENCE: ${audience || "General business"}\nDEPTH: ${depth}`}
      form={
        <>
          <Field id="question" label="Research question"><Textarea id="question" rows={3} placeholder="e.g. What are best practices for hybrid work policies?" value={question} onChange={(e) => setQuestion(e.target.value)} /></Field>
          <Field id="context" label="Context"><Textarea id="context" rows={4} placeholder="Industry, company size, constraints…" value={context} onChange={(e) => setContext(e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="audience" label="Audience"><Input id="audience" placeholder="e.g. Leadership team" value={audience} onChange={(e) => setAudience(e.target.value)} /></Field>
            <Field id="depth" label="Depth"><select id="depth" className={selectCls} value={depth} onChange={(e) => setDepth(e.target.value)}>{["Quick overview", "Standard brief", "Deep dive"].map((t) => <option key={t}>{t}</option>)}</select></Field>
          </div>
        </>
      }
    />
  );
}
