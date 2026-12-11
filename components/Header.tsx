"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Cake, LogOut, Menu, Settings, Shield, User, X } from "lucide-react";
import { Avatar } from "./Avatar";
import { signOut } from "@/app/actions";
import { cn } from "@/lib/utils";
import { displayLogin } from "@/lib/config";
import type { Viewer } from "@/lib/types";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/calendar", label: "Birthday Calendar" },
  { href: "/albums", label: "Birthday Albums" },
  { href: "/memories", label: "Team Memories" },
  { href: "/about", label: "About Our Team" },
];

export function Header({ viewer }: { viewer: Viewer }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); setMenu(false); }, [path]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="sticky top-0 z-40 bg-cream/85 backdrop-blur-xl border-b border-line/70">
      <div className="container-page h-[72px] flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-extrabold text-[17px] shrink-0">
          <span className="grid place-items-center size-9 rounded-full bg-coral"><Cake className="size-[18px]" strokeWidth={2.4} /></span>
          <span className="hidden sm:inline">Team Birthday Album</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 mx-auto" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={cn("px-4 h-11 inline-flex items-center rounded-full text-[15px] font-semibold transition",
                active(n.href) ? "bg-ink text-white" : "hover:bg-sand")}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto lg:ml-0 flex items-center gap-2">
          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenu((v) => !v)} aria-label="Profile menu" aria-expanded={menu}
              className="rounded-full p-0.5 ring-2 ring-transparent hover:ring-peach transition">
              <Avatar name={viewer.full_name} src={viewer.avatar} size={42} />
            </button>
            {menu && (
              <div className="absolute right-0 mt-2 w-64 card p-2 animate-rise" role="menu">
                <div className="px-3 py-2.5">
                  <div className="font-bold truncate">{viewer.full_name}</div>
                  <div className="text-xs text-ink-muted truncate">{displayLogin(viewer.email)}</div>
                  {viewer.role === "admin" && <span className="chip bg-butter mt-2">Admin</span>}
                </div>
                <div className="h-px bg-line my-1" />
                {viewer.employee_id && (
                  <MenuLink href={`/people/${viewer.employee_id}`} icon={<User className="size-4" />}>My birthday page</MenuLink>
                )}
                <MenuLink href="/account" icon={<Settings className="size-4" />}>Account settings</MenuLink>
                {viewer.role === "admin" && <MenuLink href="/admin" icon={<Shield className="size-4" />}>Admin dashboard</MenuLink>}
                <form action={signOut}>
                  <button className="w-full flex items-center gap-3 px-3 h-11 rounded-2xl text-sm font-semibold hover:bg-sand text-left">
                    <LogOut className="size-4" /> Sign out
                  </button>
                </form>
              </div>
            )}
          </div>
          <button className="lg:hidden grid place-items-center size-11 rounded-full hover:bg-sand" onClick={() => setOpen((v) => !v)} aria-label="Open menu" aria-expanded={open}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="lg:hidden container-page pb-4 flex flex-col gap-1 animate-rise" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={cn("px-4 h-12 flex items-center rounded-2xl font-semibold", active(n.href) ? "bg-ink text-white" : "hover:bg-sand")}>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} role="menuitem" className="flex items-center gap-3 px-3 h-11 rounded-2xl text-sm font-semibold hover:bg-sand">
      {icon}{children}
    </Link>
  );
}
