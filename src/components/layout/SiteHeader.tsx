"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { parseRoute, rememberScope, useRememberedScope } from "@/lib/edition-scope";
import { sectionHref, sections } from "@/lib/site";
import { EditionSwitcher } from "./EditionSwitcher";
import { Logo } from "./Logo";

export function SiteHeader({ years }: { years: number[] }) {
  const pathname = usePathname();
  const route = parseRoute(pathname);
  const remembered = useRememberedScope(years);
  const scope = route.scope ?? remembered;
  const year = scope === "all" ? null : scope;
  const navigation = sections.map((s) => ({
    key: s.key,
    label: s.label,
    href: sectionHref(s.key, year),
    active: route.section === s.key,
  }));

  // Guarda a edição das páginas que definem uma (para as páginas neutras).
  useEffect(() => {
    if (route.scope !== null) rememberScope(route.scope);
  }, [route.scope]);
  const [open, setOpen] = useState(false);

  // Fecha o menu móvel ao trocar de página.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-bone-100/8 bg-ink-950/95">
      <Container className="flex h-16 items-center justify-between gap-6">
        <div className="flex min-w-0 items-center gap-4">
          <Logo />
          <EditionSwitcher years={years} scope={scope} pathname={pathname} className="hidden md:inline-flex" />
        </div>
        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {navigation.map((item) => {
              const active = item.active;
              return (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                      active ? "text-gold-200" : "text-bone-300 hover:text-bone-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <SearchTrigger />
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full border border-bone-100/12 text-bone-200 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden className="size-4" /> : <Menu aria-hidden className="size-4" />}
          </button>
        </div>
      </Container>
      {open && (
        <nav id="mobile-nav" aria-label="Principal (móvel)" className="animate-fade border-t border-bone-100/8 xl:hidden">
          <Container as="div" className="py-3">
            <EditionSwitcher years={years} scope={scope} pathname={pathname} className="mb-2 flex w-full md:hidden" />
            <ul className="flex flex-col">
              {navigation.map((item) => {
                const active = item.active;
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-lg px-3 py-3 text-base ${
                        active ? "bg-ink-800 text-gold-200" : "text-bone-200"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </nav>
      )}
    </header>
  );
}
