import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, Briefcase, Copy, Download, FlaskConical, List, Loader2, MessagesSquare, Minimize2, Pencil, Send, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { streamAI, type ChatMessage } from "@/lib/ai-client";
import { useAppState } from "@/lib/app-state";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chat — AspenAI" },
      { name: "description", content: "Chat with your AI workplace assistant." },
      { property: "og:title", content: "AI Chat — AspenAI" },
      { property: "og:description", content: "Chat with your AI workplace assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const SAMPLE = "I manage a 6-person sales team in Durban. Our Q4 target is R2.4m and we are at R1.5m with 5 weeks left. Give me a weekly action plan (SAST) to close the gap without burning out the team.";

const SUGGESTIONS = ["Draft a reminder to Kagiso about the overdue R12,400 invoice", "How do I run an effective 15-minute stand-up?", "Give me a framework for prioritizing feature requests"];

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const { persona, recordGeneration } = useAppState();
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function refine(i: number, instruction: string) {
    if (loading) return;
    const before = messages.slice(0, i);
    const prompt = `INSTRUCTION: ${instruction}\nTEXT:\n"""\n${messages[i]!.content}\n"""`;
    setLoading(true);
    try {
      const full = await streamAI("refine", [{ role: "user", content: prompt }], (f) => setMessages([...before, { role: "assistant", content: f }, ...messages.slice(i + 1)]), undefined, persona);
      if (full.trim()) recordGeneration("chat", `Chat (${instruction.split(" ").slice(0, 3).join(" ")})`, full);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }
  function download(text: string) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url; a.download = "aspenai-chat.txt"; a.click();
    URL.revokeObjectURL(url);
  }

  async function send(text: string) {
    if (!text.trim() || loading) return;
    const history: ChatMessage[] = [...messages, { role: "user", content: text.trim() }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);
    try {
      const full = await streamAI("chat", history, (f) => setMessages([...history, { role: "assistant", content: f }]), undefined, persona);
      if (full.trim()) recordGeneration("chat", `Chat: ${text.trim().slice(0, 50)}`, full);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
      setMessages(history);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-4xl flex-col p-4 md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow"><MessagesSquare className="h-5 w-5" /></div>
          <div className="min-w-0"><h1 className="truncate text-xl font-bold">AI Chat</h1><p className="truncate text-xs text-muted-foreground">Ask anything about your work</p></div>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="outline" size="sm" className="border-teal/40 text-teal hover:bg-teal/10 hover:text-teal" onClick={() => setInput(SAMPLE)}><FlaskConical /> <span className="hidden sm:inline">Load Sample Data</span></Button>
          {messages.length > 0 && <Button variant="ghost" size="sm" onClick={() => setMessages([])} disabled={loading}><Trash2 /> Clear</Button>}
        </div>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border bg-card p-4 shadow-card">
        {messages.length === 0 && (
          <div className="grid h-full place-items-center text-center">
            <div className="space-y-3">
              <Bot className="mx-auto h-10 w-10 text-primary" />
              <p className="text-sm text-muted-foreground">Start a conversation or try a suggestion:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => <Button key={s} variant="outline" size="sm" className="h-auto whitespace-normal py-1.5" onClick={() => send(s)}>{s}</Button>)}
              </div>
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${m.role === "user" ? "bg-secondary text-secondary-foreground" : "bg-gradient-primary text-primary-foreground"}`}>
              {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div className={`group min-w-0 max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
              {editIdx === i ? (
                <Textarea aria-label="Edit reply" autoFocus value={m.content} rows={8} className="min-w-[260px] bg-background text-foreground" onBlur={() => setEditIdx(null)}
                  onChange={(e) => setMessages(messages.map((x, j) => (j === i ? { ...x, content: e.target.value } : x)))} />
              ) : m.role === "assistant" ? (
                m.content ? <div className="prose prose-sm max-w-none"><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown></div> : <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <p className="whitespace-pre-wrap">{m.content}</p>
              )}
              {m.role === "assistant" && m.content && !loading && editIdx !== i && (
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t pt-1.5 text-xs text-muted-foreground">
                  {([
                    [Pencil, "Edit", () => setEditIdx(i)],
                    [Copy, "Copy", () => { void navigator.clipboard.writeText(m.content); toast.success("Copied to clipboard ✓"); }],
                    [Download, "Download .txt", () => download(m.content)],
                    [Minimize2, "Make Shorter", () => void refine(i, "Make it shorter and more concise")],
                    [Briefcase, "More Formal", () => void refine(i, "Make it more formal and professional")],
                    [List, "Convert to Bullets", () => void refine(i, "Convert it into concise, scannable bullet points under clear headings")],
                  ] as const).map(([Icon, label, fn]) => (
                    <button key={label} type="button" onClick={fn} className="inline-flex items-center gap-1 hover:text-foreground"><Icon className="h-3 w-3" /> {label}</button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
        <Textarea aria-label="Message" rows={2} placeholder="Type your message… (Enter to send)" value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input); } }} className="resize-none bg-card" />
        <Button type="submit" size="icon" className="h-auto w-12" disabled={loading || !input.trim()} aria-label="Send">{loading ? <Loader2 className="animate-spin" /> : <Send />}</Button>
      </form>
    </div>
  );
}
