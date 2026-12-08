import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { NotebookPen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToolPage } from "@/components/app/tool-page";
import { Field } from "@/components/app/field";

export const Route = createFileRoute("/meetings")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer — AI Workplace Productivity Assistant" },
      { name: "description", content: "Turn messy meeting notes into summaries, decisions and action items." },
      { property: "og:title", content: "Meeting Notes Summarizer — AI Workplace Productivity Assistant" },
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
  return (
    <ToolPage
      tool="meeting"
      title="Meeting Notes Summarizer"
      description="Paste notes or a transcript to get a summary, decisions and action items."
      icon={<NotebookPen />}
      canSubmit={notes.trim().length > 20}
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
