import { useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { Copy, Eye, Loader2, Pencil, RotateCcw, Sparkles, Square, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { streamAI, type Tool } from "@/lib/ai-client";
import { Disclaimer } from "./disclaimer";

type Props = {
  tool: Tool;
  title: string;
  description: string;
  icon: ReactNode;
  form: ReactNode;
  buildPrompt: () => string | null;
  canSubmit: boolean;
};

export function ToolPage({ tool, title, description, icon, form, buildPrompt, canSubmit }: Props) {
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function run() {
    const prompt = buildPrompt();
    if (!prompt) return;
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    setEditing(false);
    setOutput("");
    try {
      await streamAI(tool, [{ role: "user", content: prompt }], setOutput, ac.signal);
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([output], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tool}-output.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
      <header className="flex items-start gap-4">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow">{icon}</div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </header>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-card">
          {form}
          <Button className="w-full" size="lg" disabled={!canSubmit || loading} onClick={run}>
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {loading ? "Generating…" : "Generate"}
          </Button>
          <Disclaimer compact />
        </section>
        <section className="flex min-h-[420px] flex-col rounded-2xl border bg-card shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <h2 className="text-sm font-semibold">AI output {output && !loading && <span className="ml-1 font-normal text-muted-foreground">· editable</span>}</h2>
            <div className="flex flex-wrap gap-1">
              {loading && (
                <Button size="sm" variant="ghost" onClick={() => abortRef.current?.abort()}><Square /> Stop</Button>
              )}
              {output && !loading && (
                <>
                  <Button size="sm" variant="ghost" onClick={() => setEditing((v) => !v)}>
                    {editing ? <Eye /> : <Pencil />} {editing ? "Preview" : "Edit"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => { void navigator.clipboard.writeText(output); toast.success("Copied to clipboard"); }}><Copy /> Copy</Button>
                  <Button size="sm" variant="ghost" onClick={download}><Download /> Save</Button>
                  <Button size="sm" variant="ghost" onClick={run}><RotateCcw /> Regenerate</Button>
                </>
              )}
            </div>
          </div>
          <div className="flex-1 p-4">
            {!output && !loading && (
              <div className="grid h-full place-items-center text-center text-sm text-muted-foreground">
                <div><Sparkles className="mx-auto mb-2 h-8 w-8 text-primary/60" />Fill in the details and click Generate.<br />You can edit the result afterwards.</div>
              </div>
            )}
            {loading && !output && <p className="text-sm text-muted-foreground">Thinking…</p>}
            {editing ? (
              <Textarea aria-label="Edit output" value={output} onChange={(e) => setOutput(e.target.value)} className="min-h-[400px] font-mono text-sm" />
            ) : (
              output && <div className="prose prose-sm max-w-none"><ReactMarkdown>{output}</ReactMarkdown></div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
