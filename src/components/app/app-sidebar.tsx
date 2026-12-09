import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Mail, NotebookPen, ListChecks, Search, MessagesSquare, History } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAppState } from "@/lib/app-state";
import { AspenLogo } from "./logo";

export const NAV = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Email Generator", url: "/email", icon: Mail },
  { title: "Meeting Summarizer", url: "/meetings", icon: NotebookPen },
  { title: "Task Planner", url: "/planner", icon: ListChecks },
  { title: "Research Assistant", url: "/research", icon: Search },
  { title: "AI Chatbot", url: "/chat", icon: MessagesSquare },
] as const;

const TOOL_URL = { email: "/email", meeting: "/meetings", planner: "/planner", research: "/research", chat: "/chat" } as const;

export function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { history, setOpenHistory } = useAppState();
  const navigate = useNavigate();
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-2 px-1 py-2">
          <AspenLogo className="h-8 w-8 shrink-0" />
          <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <p className="truncate text-base font-extrabold">AspenAI</p>
            <p className="truncate text-xs text-sidebar-foreground/60">Workplace Productivity</p>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={path === item.url} tooltip={item.title}>
                    <Link to={item.url}><item.icon /><span>{item.title}</span></Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel><History className="mr-1 h-3.5 w-3.5" /> Recent History</SidebarGroupLabel>
          <SidebarGroupContent>
            {history.length === 0 ? (
              <p className="px-2 text-xs text-sidebar-foreground/50">Your last 5 outputs appear here.</p>
            ) : (
              <SidebarMenu>
                {history.map((h) => (
                  <SidebarMenuItem key={h.id}>
                    <SidebarMenuButton
                      className="h-auto py-1.5"
                      onClick={() => {
                        setOpenHistory(h);
                        const url = TOOL_URL[h.tool as keyof typeof TOOL_URL];
                        if (url) void navigate({ to: url });
                      }}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium">{h.title}</p>
                        <p className="text-[10px] text-sidebar-foreground/50">{new Date(h.at).toLocaleString("en-ZA", { dateStyle: "short", timeStyle: "short" })}</p>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/60 px-3 py-2 text-[11px] leading-snug group-data-[collapsible=icon]:hidden">
          Built by <span className="font-semibold">Sohania Roopai</span> • <span className="text-sidebar-primary">CAPACITI AI Programme</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
