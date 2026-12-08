import { ShieldCheck } from "lucide-react";

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex gap-3 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs text-foreground">
      <ShieldCheck className="h-4 w-4 shrink-0 text-warning" />
      <p className="min-w-0">
        <span className="font-semibold">Responsible AI: </span>
        AI-generated content can be inaccurate or incomplete. Always review, edit and verify outputs before sharing or acting on them.
        {!compact && " Avoid entering confidential, personal or regulated data. You remain responsible for final decisions."}
      </p>
    </div>
  );
}
