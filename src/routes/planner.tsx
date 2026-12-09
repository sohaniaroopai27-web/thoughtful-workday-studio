import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAppState } from "@/lib/app-state";
import { ListChecks } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToolPage } from "@/components/app/tool-page";
import { Field, selectCls } from "@/components/app/field";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Task Planner — AspenAI" },
      { name: "description", content: "Prioritize your tasks and build a realistic schedule with AI." },
      { property: "og:title", content: "AI Task Planner — AspenAI" },
      { property: "og:description", content: "Prioritize your tasks and build a realistic schedule with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlannerPage,
});

function PlannerPage() {
  const [goal, setGoal] = useState("");
  const [tasks, setTasks] = useState("");
  const [hours, setHours] = useState("8");
  const [horizon, setHorizon] = useState("Today");
  const { plannerPrefill, setPlannerPrefill } = useAppState();
  useEffect(() => {
    if (plannerPrefill) {
      setTasks(plannerPrefill);
      setGoal("Complete action items from the meeting");
      setPlannerPrefill(null);
    }
  }, [plannerPrefill, setPlannerPrefill]);
  return (
    <ToolPage
      tool="planner"
      title="AI Task Planner"
      description="List your tasks and constraints — get a prioritized plan and schedule."
      icon={<ListChecks />}
      canSubmit={tasks.trim().length > 0}
      onLoadSample={() => { setGoal("Prepare the Q3 board report and close out month-end"); setTasks("Finalise Q3 board report (due Thursday 12:00 SAST)\nReconcile R1.2m supplier invoices for month-end\nPrep slides for Johannesburg client pitch on Friday\nReview 3 CVs for the Pretoria analyst role\nReply to SARS VAT query\nTeam 1:1s with Nomsa and Pieter"); setHorizon("This week"); setHours("8"); }}
      historyTitle={() => `Plan: ${goal || horizon}`}
      buildPrompt={() => `MAIN GOAL: ${goal || "Not specified"}\nTIME HORIZON: ${horizon}\nHOURS AVAILABLE PER DAY: ${hours}\nTASKS (with any deadlines):\n${tasks}`}
      form={
        <>
          <Field id="goal" label="Main goal"><Input id="goal" placeholder="e.g. Ship the onboarding redesign" value={goal} onChange={(e) => setGoal(e.target.value)} /></Field>
          <Field id="tasks" label="Tasks" hint="One per line; add deadlines if any"><Textarea id="tasks" rows={8} value={tasks} onChange={(e) => setTasks(e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="horizon" label="Plan for"><select id="horizon" className={selectCls} value={horizon} onChange={(e) => setHorizon(e.target.value)}>{["Today", "This week", "Next 2 weeks", "This month"].map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field id="hours" label="Hours / day"><Input id="hours" type="number" min={1} max={16} value={hours} onChange={(e) => setHours(e.target.value)} /></Field>
          </div>
        </>
      }
    />
  );
}
