import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToolPage } from "@/components/app/tool-page";
import { Field, selectCls } from "@/components/app/field";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator — AI Workplace Productivity Assistant" },
      { name: "description", content: "Draft professional emails in seconds with AI." },
      { property: "og:title", content: "Smart Email Generator — AI Workplace Productivity Assistant" },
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
  const [tone, setTone] = useState("Professional");
  const [length, setLength] = useState("Medium");
  return (
    <ToolPage
      tool="email"
      title="Smart Email Generator"
      description="Describe what you need and get a polished, ready-to-edit email."
      icon={<Mail />}
      canSubmit={purpose.trim().length > 0}
      buildPrompt={() => `RECIPIENT: ${recipient || "Not specified"}\nPURPOSE: ${purpose}\nKEY POINTS:\n${points || "None"}\nTONE: ${tone}\nLENGTH: ${length}`}
      form={
        <>
          <Field id="recipient" label="Recipient"><Input id="recipient" placeholder="e.g. Sarah, Head of Marketing" value={recipient} onChange={(e) => setRecipient(e.target.value)} /></Field>
          <Field id="purpose" label="Purpose"><Input id="purpose" placeholder="e.g. Follow up on Q3 budget proposal" value={purpose} onChange={(e) => setPurpose(e.target.value)} /></Field>
          <Field id="points" label="Key points" hint="One per line"><Textarea id="points" rows={5} value={points} onChange={(e) => setPoints(e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="tone" label="Tone"><select id="tone" className={selectCls} value={tone} onChange={(e) => setTone(e.target.value)}>{["Professional", "Friendly", "Formal", "Persuasive", "Apologetic", "Concise"].map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field id="length" label="Length"><select id="length" className={selectCls} value={length} onChange={(e) => setLength(e.target.value)}>{["Short", "Medium", "Long"].map((t) => <option key={t}>{t}</option>)}</select></Field>
          </div>
        </>
      }
    />
  );
}
