import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { NotebookPen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import { ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/lib/app-state";
import { ToolPage } from "@/components/app/tool-page";
import { Field } from "@/components/app/field";

export const Route = createFileRoute("/meetings")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer — AspenAI" },
      { name: "description", content: "Turn messy meeting notes into summaries, decisions and action items." },
      { property: "og:title", content: "Meeting Notes Summarizer — AspenAI" },
      { property: "og:description", content: "Turn messy meeting notes into summaries, decisions and action items." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MeetingsPage,
});

function MeetingsPage() {
  const [title, setTitle] = useState("");
  const [attendees, setAttendees] = useState("");
  const [notes, setNotes] = useState("");
  const { setPlannerPrefill } = useAppState();
  const navigate = useNavigate();
  return (
    <ToolPage
      tool="meeting"
      title="Meeting Notes Summarizer"
      description="Paste notes or a transcript to get a summary, decisions and action items."
      icon={<NotebookPen />}
      canSubmit={notes.trim().length > 20}
      onLoadSample={() => { setTitle("Weekly Operations Sync — Sandton Office"); setAttendees("Sipho Dlamini (Ops Lead), Aisha Patel (Finance), Johan van der Merwe (IT), Lerato Mokoena (HR)"); setNotes("Meeting held Tuesday 10:00 SAST on Teams. Sipho opened: load-shedding stage 4 last week caused 6 hours of downtime at the Midrand warehouse. Johan says the UPS upgrade quote is R185,000; Aisha needs a cost-benefit by month end before approving. Decision: proceed with getting two more supplier quotes. Lerato raised that the new hybrid policy goes live 1 September — managers must confirm team schedules by 25 August. Johan to roll out VPN to 40 remote staff by next Friday. Aisha flagged the courier budget is R22,000 over for Q2. Sipho will review courier contracts with DSV and Courier Guy. Open question: whether the Durban branch joins the hybrid pilot. Next meeting same time next week."); }}
      historyTitle={() => `Meeting: ${title || "Summary"}`}
      extraActions={(out) => <Button size="sm" variant="secondary" onClick={() => { setPlannerPrefill(extractActions(out)); void navigate({ to: "/planner" }); }}><ListChecks /> Send Action Items to Task Planner</Button>}
      buildPrompt={() => `MEETING: ${title || "Untitled"}\nATTENDEES: ${attendees || "Not listed"}\nNOTES / TRANSCRIPT:\n"""\n${notes}\n"""`}
      form={
        <>
          <Field id="title" label="Meeting title"><Input id="title" placeholder="e.g. Weekly product sync" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field id="attendees" label="Attendees"><Input id="attendees" placeholder="e.g. Ana, Ben, Chloe" value={attendees} onChange={(e) => setAttendees(e.target.value)} /></Field>
          <Field id="notes" label="Notes or transcript" hint="At least a few sentences"><Textarea id="notes" rows={12} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        </>
      }
    />
  );
}

function extractActions(out: string): string {
  const m = out.match(/##\s*Action Items[^\n]*\n([\s\S]*?)(?=\n##\s|$)/i);
  const section = (m?.[1] ?? out).split("\n").map((l) => l.trim()).filter((l) => l && !/^\|?\s*[-:]+\s*\|/.test(l) && !/^\|?\s*owner\s*\|/i.test(l));
  return section.map((l) => l.startsWith("|") ? l.split("|").map((c) => c.trim()).filter(Boolean).join(" — ") : l.replace(/^[-*]\s*/, "")).join("\n");
}
