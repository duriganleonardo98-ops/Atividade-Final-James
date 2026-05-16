import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Tag, Trash2, Pencil, AlertTriangle } from "lucide-react";
import { animateCardDelete } from "../animations/inventario";
import { formatBRL } from "../utils/format";
import type { Produto } from "../types";

interface Props {
  produto: Produto;
  index?: number;
  onDelete: (id: number) => void;
  onEdit: (produto: Produto) => void;
  deleting?: boolean;
}

export function ProdutoCard({ produto, onDelete, onEdit, deleting }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirmDelete = () => {
    setConfirmOpen(false);
    if (!ref.current) {
      onDelete(produto.id);
      return;
    }
    animateCardDelete(ref.current, () => onDelete(produto.id));
  };

  return (
    <>
      <div
        ref={ref}
        className="card group relative p-5 flex flex-col gap-4 overflow-hidden"
      >
        <div
          className="absolute -top-12 -right-12 h-32 w-32 rounded-full
                     bg-gradient-to-br from-brand-500/20 to-violet-500/10 blur-2xl
                     opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        />
        <div className="flex items-start justify-between gap-3 relative">
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold tracking-tight truncate" title={produto.nome}>
              {produto.nome}
            </h3>
            <p className="mt-2 text-2xl font-extrabold bg-gradient-to-r from-brand-600 to-violet-500 bg-clip-text text-transparent">
              {formatBRL(produto.preco)}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              type="button"
              onClick={() => onEdit(produto)}
              aria-label={`Editar ${produto.nome}`}
              className="h-8 w-8 rounded-lg flex items-center justify-center
                         text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors"
            >
              <Pencil size={13} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={deleting}
              aria-label={`Excluir ${produto.nome}`}
              className="h-8 w-8 rounded-lg flex items-center justify-center
                         text-rose-500 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        <div className="relative flex items-center justify-between">
          <span className="chip">
            <Tag size={12} />
            {produto.categoria?.nome ?? "Sem categoria"}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-slate-400">
            #{produto.id}
          </span>
        </div>
      </div>

      {createPortal(
        <div
          className={`fixed inset-0 z-[9999] flex items-center justify-center p-4
                      transition-opacity duration-200 ${
                        confirmOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
          style={{ background: "rgba(2,6,23,0.82)", backdropFilter: "blur(8px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setConfirmOpen(false); }}
        >
          <div
            className={`w-full max-w-sm rounded-2xl glass shadow-2xl p-6
                        transition-all duration-300 ${
                          confirmOpen
                            ? "scale-100 translate-y-0 opacity-100"
                            : "scale-95 translate-y-4 opacity-0"
                        }`}
          >
            <div className="flex items-start gap-4 mb-5">
              <div className="h-11 w-11 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0">
                <AlertTriangle size={22} className="text-rose-500" />
              </div>
              <div>
                <h3 className="font-bold text-base">Confirmar exclusão</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Remover{" "}
                  <strong className="text-slate-700 dark:text-slate-200">
                    &ldquo;{produto.nome}&rdquo;
                  </strong>?
                  {" "}Essa ação não pode ser desfeita.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="btn-ghost"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800
                           text-white text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                <Trash2 size={13} /> Excluir
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
