import { ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function EthicsModal({ trigger }: { trigger: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>AI Ethics & Limitations</DialogTitle>
          <DialogDescription>How to use AspenAI responsibly.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <section><h3 className="font-semibold">Hallucination checks</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
              <li>AI can produce confident but incorrect facts, figures, names or dates.</li>
              <li>Verify statistics, legal, financial (ZAR) and compliance details against primary sources.</li>
              <li>Cross-check summaries against the original meeting notes before sharing.</li>
              <li>The research assistant has a knowledge cutoff and does not browse the web.</li>
            </ul></section>
          <section><h3 className="font-semibold">Data privacy</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
              <li>Do not enter personal information protected under POPIA, passwords or client-confidential data.</li>
              <li>Your text is sent to an AI model to generate the response.</li>
              <li>Recent history is stored only in this browser and can be cleared anytime.</li>
            </ul></section>
          <section><h3 className="font-semibold">Bias mitigation</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
              <li>AI models can reflect biases in their training data around gender, race, language or region.</li>
              <li>Check outputs for fair, inclusive wording before sending them to colleagues or clients.</li>
              <li>Don't use AI output alone for hiring, performance or other decisions about people.</li>
            </ul></section>
          <section><h3 className="font-semibold">Human-in-the-loop verification</h3>
            <p className="mt-1 text-muted-foreground">Every output is editable for a reason: read it, correct it and approve it yourself. You remain accountable for what you send and decide.</p></section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function DisclaimerBar() {
  return (
    <div className="sticky bottom-0 z-10 flex items-center gap-2 border-t bg-card/95 px-4 py-2 text-xs backdrop-blur">
      <ShieldCheck className="h-4 w-4 shrink-0 text-teal" />
      <p className="min-w-0 flex-1 text-muted-foreground"><span className="font-semibold text-foreground">Responsible AI:</span> outputs may be inaccurate. Review and verify before use; don't share sensitive data.</p>
      <EthicsModal trigger={<button type="button" className="shrink-0 font-semibold text-primary hover:underline">AI Ethics & Limitations</button>} />
    </div>
  );
}
