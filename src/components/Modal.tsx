import type { ReactNode } from "react";
import { X } from "lucide-react";

export function Modal({ title, onClose, children, wide = false }: {
  title: string; onClose: () => void; children: ReactNode; wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <section role="dialog" aria-modal="true" aria-label={title}
        className={`my-auto w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7 ${wide ? "max-w-2xl" : "max-w-lg"}`}>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
          <button className="icon-button" aria-label="Close" onClick={onClose}><X size={19}/></button>
        </div>
        {children}
      </section>
    </div>
  );
}