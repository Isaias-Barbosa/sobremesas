"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CakeSlice,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";

import { logoutAction } from "@/app/actions/auth";

const links = [
  { href: "/", label: "Visão geral", icon: LayoutDashboard },
  { href: "/encomendas", label: "Encomendas", icon: ClipboardList },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/sobremesas", label: "Sobremesas", icon: CakeSlice },
  { href: "/financeiro", label: "Financeiro", icon: Wallet },
  { href: "/conta", label: "Conta", icon: UserCog },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cocoa text-caramel-light">
            <CakeSlice className="h-4 w-4" />
          </span>
          <span className="text-sm sm:text-base">Sobremesas da Paula</span>
        </Link>

        <nav className="order-3 flex w-full gap-1 overflow-x-auto pb-1 sm:order-none sm:ml-4 sm:w-auto sm:flex-1 sm:pb-0">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-cocoa font-semibold text-cream"
                    : "font-medium text-cocoa-light hover:bg-cream hover:text-cocoa"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <form action={logoutAction} className="ml-auto">
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-cocoa-light hover:bg-cream hover:text-cocoa"
            title="Sair do sistema"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </form>
      </div>
    </header>
  );
}
