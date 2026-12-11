"use client";

import { useId, useState } from "react";
import { ListVideo, X } from "lucide-react";

/**
 * Vídeo em largura total; a lista de momentos é opcional e abre ao lado
 * (embaixo, no celular) só quando a pessoa pede.
 */
export function VodLayout({
  children,
  moments,
  footer,
}: {
  children: React.ReactNode;
  moments: React.ReactNode;
  footer: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={open && moments ? "grid gap-4 lg:grid-cols-[1.6fr_1fr]" : ""}>
      <div>
        {children}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {moments && (
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls={panelId}
              className="inline-flex items-center gap-1.5 rounded-md border border-bone-100/10 px-3 py-1.5 text-sm text-bone-200 transition-colors hover:border-gold-300/40 hover:text-gold-300"
            >
              <ListVideo aria-hidden className="size-4" />
              {open ? "Esconder momentos" : "Momentos de cada categoria"}
            </button>
          )}
          {footer}
        </div>
      </div>

      {moments && open && (
        <div id={panelId} className="surface relative max-h-[28rem] overflow-y-auto p-4 lg:max-h-none lg:self-stretch">
          <div className="mb-3 flex items-center justify-between">
            <p className="eyebrow">Momentos de cada categoria</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar momentos"
              className="rounded p-1 text-bone-400 hover:text-bone-100"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
          <div className="lg:absolute lg:inset-x-4 lg:bottom-4 lg:top-12 lg:overflow-y-auto">{moments}</div>
        </div>
      )}
    </div>
  );
}
