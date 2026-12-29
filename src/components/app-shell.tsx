import {
  Activity,
  Bot,
  ChevronDown,
  FileBarChart,
  GitBranch,
  LayoutDashboard,
  Menu,
  RotateCcw,
  ShieldAlert,
  Siren,
  TestTube2,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useDemo } from "@/components/demo-provider";
import { cn } from "@/lib/utils";

const navItems = [
  { title: "Overview", to: "/", icon: LayoutDashboard },
  { title: "Service Map", to: "/service-map", icon: GitBranch },
  { title: "Incidents", to: "/incidents", icon: Siren },
  { title: "Simulations", to: "/simulations", icon: TestTube2 },
  { title: "Copilot", to: "/copilot", icon: Bot },
  { title: "Resilience Reports", to: "/reports", icon: FileBarChart },
] as const;

function RailTwinMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path
        d="M7 29V11l13-6 13 6v18l-13 6-13-6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M14 24V16l6-3 6 3v8l-6 3-6-3Z" fill="currentColor" />
    </svg>
  );
}

function Navigation({ onNavigate }: { onNavigate?: (() => void) | undefined }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary navigation">
      <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Command center
      </p>
      {navItems.map((item) => {
        const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-primary shadow-sm"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            )}
          >
            <Icon
              className={cn(
                "size-[18px] shrink-0",
                active
                  ? "text-sidebar-primary"
                  : "text-muted-foreground group-hover:text-sidebar-foreground",
              )}
            />
            <span className="truncate">{item.title}</span>
            {active ? <span className="ml-auto size-1.5 rounded-full bg-sidebar-primary" /> : null}
          </Link>
        );
      })}
    </nav>
  );
}

function TenantCard() {
  return (
    <div className="mx-3 mb-4 rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-3">
      <div className="flex items-center gap-2">
        <div className="rounded-md bg-primary/10 p-1.5 text-primary">
          <Activity className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-sidebar-foreground">Northstar Pay</p>
          <p className="truncate text-[10px] text-muted-foreground">Fictional tenant</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[10px] text-muted-foreground">
        <span>Graph version</span>
        <span className="font-mono text-sidebar-foreground/80">v0.4</span>
      </div>
    </div>
  );
}

function SidebarContents({ onNavigate }: { onNavigate?: (() => void) | undefined }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
        <RailTwinMark className="size-8 text-sidebar-primary" />
        <div>
          <p className="text-lg font-semibold tracking-tight text-sidebar-foreground">RailTwin</p>
          <p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            Financial infrastructure
          </p>
        </div>
      </div>
      <Navigation onNavigate={onNavigate} />
      <TenantCard />
      <div className="border-t border-sidebar-border px-5 py-4 text-[10px] leading-4 text-muted-foreground">
        <div className="mb-1 flex items-center gap-1.5 text-warning">
          <ShieldAlert className="size-3.5" />
          <span>Simulation environment</span>
        </div>
        No live monitoring or production connection.
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { resetDemo } = useDemo();

  function handleReset() {
    resetDemo();
    toast.success("Demo reset", {
      description: "Incidents and simulation history returned to the seeded snapshot.",
    });
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
          <SidebarContents />
        </aside>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="left"
            className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>RailTwin navigation</SheetTitle>
            </SheetHeader>
            <SidebarContents onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border/80 bg-background/90 px-3 backdrop-blur-xl sm:gap-4 sm:px-6">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 lg:hidden"
                  aria-label="Open navigation"
                  onClick={() => setMobileOpen(true)}
                >
                  <Menu className="size-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Open navigation</TooltipContent>
            </Tooltip>

            <div className="flex min-w-0 items-center gap-2 lg:hidden">
              <RailTwinMark className="size-7 shrink-0 text-primary" />
              <span className="hidden text-sm font-semibold min-[380px]:inline">RailTwin</span>
            </div>

            <Badge
              variant="outline"
              className="hidden shrink-0 border-primary/30 bg-primary/10 font-mono text-[10px] tracking-wide text-primary md:inline-flex"
            >
              DEMO ENVIRONMENT
            </Badge>

            <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
              <Select value="upi-collect" onValueChange={() => undefined}>
                <SelectTrigger
                  aria-label="Select service"
                  className="h-9 w-[170px] min-w-0 border-border/80 bg-card text-xs sm:w-[210px]"
                >
                  <span className="truncate">UPI Collect & Pay</span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upi-collect">UPI Collect & Pay</SelectItem>
                </SelectContent>
              </Select>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0 border-border/80 bg-card"
                    onClick={handleReset}
                    aria-label="Reset demo"
                  >
                    <RotateCcw className="size-3.5" />
                    <span className="hidden sm:inline">Reset demo</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  Restore seeded incidents and clear simulation history
                </TooltipContent>
              </Tooltip>

              <div className="hidden items-center gap-2 border-l border-border pl-3 xl:flex">
                <Avatar className="size-8 border border-primary/30">
                  <AvatarFallback className="bg-primary/15 font-mono text-xs font-semibold text-primary">
                    GE
                  </AvatarFallback>
                </Avatar>
                <div className="leading-tight">
                  <p className="text-xs font-medium">Gopinath E</p>
                  <p className="text-[10px] text-muted-foreground">Demo operator</p>
                </div>
                <ChevronDown className="size-3.5 text-muted-foreground" />
              </div>
              <Avatar className="size-8 border border-primary/30 xl:hidden">
                <AvatarFallback className="bg-primary/15 font-mono text-xs font-semibold text-primary">
                  GE
                </AvatarFallback>
              </Avatar>
            </div>
          </header>

          <div
            role="note"
            className="border-b border-warning/20 bg-warning/10 px-3 py-2 text-center text-[10px] font-semibold tracking-[0.12em] text-warning sm:text-[11px] sm:tracking-[0.16em]"
          >
            DEMO DATA — NOT CONNECTED TO PRODUCTION
          </div>

          <main className="mx-auto min-w-0 w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
