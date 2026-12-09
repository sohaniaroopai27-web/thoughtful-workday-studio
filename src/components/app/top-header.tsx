import { Clock, UserCog } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PERSONAS, formatMinutes, useAppState, type Persona } from "@/lib/app-state";

export function TopHeader() {
  const { persona, setPersona, minutesSaved } = useAppState();
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur">
      <SidebarTrigger />
      <span className="hidden truncate text-sm font-semibold sm:inline">AspenAI</span>
      <div className="ml-auto flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground" title="15 minutes saved per generation">
          <Clock className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Time Saved:</span> {formatMinutes(minutesSaved)}
        </div>
        <Select value={persona} onValueChange={(v) => setPersona(v as Persona)}>
          <SelectTrigger className="h-8 w-[150px] text-xs" aria-label="Role Persona">
            <UserCog className="h-3.5 w-3.5 text-primary" /><SelectValue />
          </SelectTrigger>
          <SelectContent>{PERSONAS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
        </Select>
      </div>
    </header>
  );
}
