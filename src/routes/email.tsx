import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolPage } from "@/components/app/tool-page";
import { Field, selectCls } from "@/components/app/field";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator — AspenAI" },
      { name: "description", content: "Draft professional emails in seconds with AI." },
      { property: "og:title", content: "Smart Email Generator — AspenAI" },
      { property: "og:description", content: "Draft professional emails in seconds with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmailPage,
});

function EmailPage() {
  const [recipient, setRecipient] = useState("");
  const [purpose, setPurpose] = useState("");
  const [points, setPoints] = useState("");
  const [tone, setTone] = useState("Formal");
  const [length, setLength] = useState("Medium");
  const [audience, setAudience] = useState("Client");
  return (
    <ToolPage
      tool="email"
      title="Smart Email Generator"
      description="Describe what you need and get a polished, ready-to-edit email."
      icon={<Mail />}
      canSubmit={purpose.trim().length > 0}
      onLoadSample={() => { setRecipient("Thandiwe Nkosi, Finance Manager (thandiwe.nkosi@example.co.za)"); setPurpose("Request approval for the Q3 Cape Town client workshop budget"); setPoints("Total budget R48,500 including venue and catering\nWorkshop on 14 August, 09:00–15:00 SAST in Cape Town\n12 client attendees from Johannesburg and Durban\nNeed approval by Friday to secure the venue deposit of R10,000"); setTone("Formal"); setAudience("Manager"); setLength("Medium"); }}
      historyTitle={() => `Email: ${purpose || "Draft"}`}
      extraActions={(out) => <Button size="sm" variant="secondary" onClick={() => openInEmail(out, recipient)}><Send /> Open in Email App</Button>}
      buildPrompt={() => `RECIPIENT: ${recipient || "Not specified"}\nPURPOSE: ${purpose}\nKEY POINTS:\n${points || "None"}\nAUDIENCE: ${audience}\nTONE: ${tone}\nLENGTH: ${length}`}
      form={
        <>
          <Field id="recipient" label="Recipient"><Input id="recipient" placeholder="e.g. Sarah, Head of Marketing" value={recipient} onChange={(e) => setRecipient(e.target.value)} /></Field>
          <Field id="purpose" label="Purpose"><Input id="purpose" placeholder="e.g. Follow up on Q3 budget proposal" value={purpose} onChange={(e) => setPurpose(e.target.value)} /></Field>
          <Field id="points" label="Key points" hint="One per line"><Textarea id="points" rows={5} value={points} onChange={(e) => setPoints(e.target.value)} /></Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field id="tone" label="Tone"><select id="tone" className={selectCls} value={tone} onChange={(e) => setTone(e.target.value)}>{["Formal", "Friendly", "Persuasive", "Warm Local Business"].map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field id="length" label="Length"><select id="length" className={selectCls} value={length} onChange={(e) => setLength(e.target.value)}>{["Short", "Medium", "Detailed"].map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field id="audience" label="Audience"><select id="audience" className={selectCls} value={audience} onChange={(e) => setAudience(e.target.value)}>{["Client", "Manager", "Team"].map((t) => <option key={t}>{t}</option>)}</select></Field>
          </div>
        </>
      }
    />
  );
}

function openInEmail(out: string, recipient: string) {
  const m = out.match(/\*\*Subject:\*\*\s*(.+)/i) ?? out.match(/Subject:\s*(.+)/i);
  const subject = m?.[1]?.trim() ?? "";
  const body = out.replace(/^.*Subject:.*\n?/im, "").replace(/\*\*/g, "").trim();
  const to = recipient.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0] ?? "";
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
