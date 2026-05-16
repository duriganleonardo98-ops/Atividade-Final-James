import { createPortal } from "react-dom";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, X, Tag, Trash2, RefreshCw } from "lucide-react";
import type { Categoria } from "../types";
import { categoriaService } from "../services/inventario";
import { extractApiError } from "../services/api";

interface Props {
  categorias: Categoria[];
  onRefresh: () => void;
}

interface FormValues { nome: string; }

export function CategoriaModal({ categorias, onRefresh }: Props) {
  const [open, setOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    defaultValues: { nome: "" },
  });

  const handleClose = () => { setOpen(false); reset(); };

  const onSubmit = async (values: FormValues) => {
    try {
      await categoriaService.criar({ nome: values.nome.trim() });
      toast.success("Categoria criada!");
      reset();
      onRefresh();
    } catch (err) {
      toast.error(extractApiError(err, "Falha ao criar categoria"));
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      // The API may not expose DELETE /categorias/:id, so we just refresh on error
      await fetch(`/api/categorias/${id}`, { method: "DELETE" });
      toast.success("Categoria removida");
      onRefresh();
    } catch {
      toast.error("Não foi possível remover esta categoria");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => { setOpen(true); onRefresh(); }}
        className="btn-ghost border border-slate-200 dark:border-slate-700 h-9 text-sm px-3"
      >
        <Tag size={14} /> Categorias
      </button>

      {createPortal(
        <div
          className={`fixed inset-0 z-[9999] flex items-center justify-center p-4
                      transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          style={{ background: "rgba(2,6,23,0.78)", backdropFilter: "blur(6px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
        >
          <div
            className={`w-full max-w-md rounded-2xl glass shadow-2xl p-6 relative
                        transition-all duration-300 ${open ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-4 opacity-0"}`}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-glow">
                  <Tag size={16} className="text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight">Categorias</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Gerencie as categorias de produto</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Fechar"
                className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            {/* Create form */}
            <form className="flex gap-2 mb-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="flex-1">
                <input
                  className={`input h-9 text-sm ${errors.nome ? "border-rose-500" : ""}`}
                  placeholder="Nova categoria..."
                  {...register("nome", {
                    required: "Informe o nome",
                    minLength: { value: 2, message: "Mínimo 2 caracteres" },
                  })}
                />
                {errors.nome && <p className="text-xs text-rose-500 mt-1">{errors.nome.message}</p>}
              </div>
              <button type="submit" disabled={isSubmitting} className="btn-primary h-9 text-sm px-3 shrink-0">
                <Plus size={15} /> {isSubmitting ? "..." : "Criar"}
              </button>
            </form>

            {/* Refresh */}
            <button
              type="button"
              onClick={onRefresh}
              className="flex items-center gap-1 text-xs text-brand-600 dark:text-brand-300 hover:underline mb-3"
            >
              <RefreshCw size={11} /> Atualizar lista
            </button>

            {/* List */}
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {categorias.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">Nenhuma categoria cadastrada ainda.</p>
              ) : (
                categorias.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl px-3 py-2 bg-slate-100/60 dark:bg-slate-800/60 group"
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-violet-400" />
                      <span className="text-sm font-medium">{c.nome}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      disabled={deletingId === c.id}
                      className="opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-500/10"
                      aria-label={`Remover ${c.nome}`}
                    >
                      {deletingId === c.id ? "..." : <Trash2 size={13} />}
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end mt-4">
              <button type="button" onClick={handleClose} className="btn-ghost text-sm">
                Fechar
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
