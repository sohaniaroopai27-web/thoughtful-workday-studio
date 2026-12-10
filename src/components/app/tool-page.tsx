import { useEffect, useRef, useState, type ReactNode } from "react";
import { Copy, Download, FlaskConical, Loader2, Minimize2, Briefcase, List, RotateCcw, Sparkles, Square } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { streamAI, type Tool } from "@/lib/ai-client";
import { useAppState } from "@/lib/app-state";

type Props = {
  tool: Tool;
  title: string;
  description: string;
  icon: ReactNode;
  form: ReactNode;
  buildPrompt: () => string | null;
  historyTitle: () => string;
  canSubmit: boolean;
  onLoadSample: () => void;
  extraActions?: (output: string) => ReactNode;
};

export function ToolPage({ tool, title, description, icon, form, buildPrompt, historyTitle, canSubmit, onLoadSample, extraActions }: Props) {
  const { persona, recordGeneration, openHistory, setOpenHistory } = useAppState();
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (openHistory && openHistory.tool === tool) {
      setOutput(openHistory.content);
      setOpenHistory(null);
    }
  }, [openHistory, tool, setOpenHistory]);

  async function call(t: Tool, prompt: string, label: string) {
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    setOutput("");
    try {
      const full = await streamAI(t, [{ role: "user", content: prompt }], setOutput, ac.signal, persona);
      if (full.trim()) recordGeneration(tool, label, full);
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function run() {
    const prompt = buildPrompt();
    if (prompt) void call(tool, prompt, historyTitle());
  }
  function refine(instruction: string) {
    void call("refine", `INSTRUCTION: ${instruction}\nTEXT:\n"""\n${output}\n"""`, `${historyTitle()} (${instruction})`);
  }
  function download() {
    const url = URL.createObjectURL(new Blob([output], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `aspenai-${tool}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const ready = !!output && !loading;
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
      <header className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 sm:flex">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow">{icon}</div>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <Button variant="outline" className="col-span-2 border-teal/40 text-teal hover:bg-teal/10 hover:text-teal" onClick={onLoadSample}>
          <FlaskConical /> Load Sample Data
        </Button>
      </header>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-card">
          {form}
          <Button className="w-full bg-gradient-primary" size="lg" disabled={!canSubmit || loading} onClick={run}>
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {loading ? "Generating…" : `Generate as ${persona}`}
          </Button>
        </section>
        <section className="flex min-h-[460px] flex-col rounded-2xl border bg-card shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <h2 className="text-sm font-semibold">AI output <span className="font-normal text-muted-foreground">· editable</span></h2>
            <div className="flex flex-wrap gap-1">
              {loading && <Button size="sm" variant="ghost" onClick={() => abortRef.current?.abort()}><Square /> Stop</Button>}
              {ready && (
                <>
                  <Button size="sm" variant="ghost" onClick={() => { void navigator.clipboard.writeText(output); toast.success("Copied to clipboard ✓"); }}><Copy /> Copy</Button>
                  <Button size="sm" variant="ghost" onClick={download}><Download /> Download .txt</Button>
                  <Button size="sm" variant="ghost" onClick={run}><RotateCcw /> Regenerate</Button>
                </>
              )}
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            {!output && !loading ? (
              <div className="grid flex-1 place-items-center text-center text-sm text-muted-foreground">
                <div><Sparkles className="mx-auto mb-2 h-8 w-8 text-primary/60" />Fill in the details — or click <b>Load Sample Data</b> — then Generate.<br />The result appears here and stays editable.</div>
              </div>
            ) : (
              <Textarea
                aria-label="AI output"
                value={loading && !output ? "Thinking…" : output}
                readOnly={loading}
                onChange={(e) => setOutput(e.target.value)}
                className="min-h-[380px] flex-1 font-mono text-sm leading-relaxed"
              />
            )}
            {ready && (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => refine("Make it shorter and more concise")}><Minimize2 /> Make Shorter</Button>
                <Button size="sm" variant="secondary" onClick={() => refine("Make it more formal and professional")}><Briefcase /> More Formal</Button>
                <Button size="sm" variant="secondary" onClick={() => refine("Convert it into concise, scannable bullet points under clear headings")}><List /> Convert to Bullets</Button>
                {extraActions?.(output)}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
