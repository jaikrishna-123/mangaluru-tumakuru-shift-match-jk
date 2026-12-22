import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Briefcase, ClipboardList, User, LayoutDashboard, Shield, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { LogoMark } from "./Logo";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function Header() {
  const { session, roles } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 border-b bg-card/95">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2 font-bold text-primary">
          <LogoMark /> <span className="truncate">Find My Work</span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
          <Link to="/jobs" className="hover:text-accent">Jobs</Link>
          {roles.includes("student") && <Link to="/applications" className="hover:text-accent">My applications</Link>}
          {roles.includes("employer") && <Link to="/employer" className="hover:text-accent">Employer dashboard</Link>}
          {roles.includes("admin") && <Link to="/admin" className="hover:text-accent">Admin</Link>}
          {session && <Link to="/profile" className="hover:text-accent">Profile</Link>}
        </nav>
        {session ? (
          <Button variant="ghost" size="sm" onClick={async () => { await supabase.auth.signOut(); void navigate({ to: "/" }); }}>
            <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Log out</span>
          </Button>
        ) : (
          <Button asChild size="sm"><Link to="/login">Login</Link></Button>
        )}
      </div>
    </header>
  );
}

export function BottomNav() {
  const { session, roles } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const items: { to: string; label: string; icon: ReactNode }[] = [{ to: "/jobs", label: "Jobs", icon: <Briefcase className="h-5 w-5" /> }];
  if (roles.includes("employer")) items.push({ to: "/employer", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> });
  else items.push({ to: "/applications", label: "Applications", icon: <ClipboardList className="h-5 w-5" /> });
  if (roles.includes("admin")) items.push({ to: "/admin", label: "Admin", icon: <Shield className="h-5 w-5" /> });
  items.push({ to: session ? "/profile" : "/login", label: "Profile", icon: <User className="h-5 w-5" /> });
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-card md:hidden" aria-label="Main">
      <div className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
        {items.map((i) => (
          <Link key={i.label} to={i.to} className={`flex flex-col items-center gap-0.5 py-2 text-xs ${path.startsWith(i.to) ? "text-accent font-semibold" : "text-muted-foreground"}`}>
            {i.icon}{i.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 border-t bg-primary pb-20 text-primary-foreground md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm sm:grid-cols-3">
        <div><div className="flex items-center gap-2 font-bold"><LogoMark className="h-6 w-6" /> Find My Work</div>
          <p className="mt-2 opacity-80">Flexible part-time jobs for students in Mangaluru and Tumakuru.</p></div>
        <div className="space-y-1"><p className="font-semibold">Students</p><Link to="/jobs" className="block opacity-80">Browse jobs</Link><Link to="/signup" className="block opacity-80">Create account</Link></div>
        <div className="space-y-1"><p className="font-semibold">Employers</p><Link to="/signup" search={{ role: "employer" }} className="block opacity-80">Post a job</Link><p className="opacity-80">Your contact details stay private.</p></div>
      </div>
    </footer>
  );
}

export function Page({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      {title && <h1 className="mb-4 text-2xl font-bold text-primary">{title}</h1>}
      {children}
    </main>
  );
}

export function RequireRole({ role, children }: { role: "student" | "employer" | "admin" | "any"; children: ReactNode }) {
  const { session, roles, loading } = useAuth();
  if (loading) return <Page><div className="h-40 animate-pulse rounded-xl bg-muted" /></Page>;
  if (!session) return <Page><div className="rounded-xl border bg-card p-6 text-center"><p className="mb-4">Please log in to continue.</p><Button asChild><Link to="/login">Login</Link></Button></div></Page>;
  if (role !== "any" && !roles.includes(role)) return <Page><div className="rounded-xl border bg-card p-6 text-center">This page is only for {role}s.</div></Page>;
  return <>{children}</>;
}
