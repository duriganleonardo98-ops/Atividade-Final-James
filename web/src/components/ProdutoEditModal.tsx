import { createPortal } from "react-dom";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { X, Pencil } from "lucide-react";
import type { Categoria, Produto, ProdutoRequest } from "../types";
import { produtoService } from "../services/inventario";
import { extractApiError } from "../services/api";

interface Props {
  produto: Produto | null;
  categorias: Categoria[];
  produtosNomes: string[];
  onClose: () => void;
  onUpdated: () => void;
}

interface FormValues {
  nome: string;
  preco: string;
  categoriaId: string;
}

export function ProdutoEditModal({ produto, categorias, produtosNomes, onClose, onUpdated }: Props) {
  const open = produto !== null;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>();

  useEffect(() => {
    if (produto) {
      reset({
        nome: produto.nome,
        preco: produto.preco.toFixed(2),
        categoriaId: String(produto.categoria?.id ?? ""),
      });
    }
  }, [produto, reset]);

  const onSubmit = async (values: FormValues) => {
    if (!produto) return;

    const nomeTrim = values.nome.trim();
    const otherNames = produtosNomes.filter(
      (n) => n.toLowerCase() !== produto.nome.toLowerCase()
    );
    if (otherNames.some((n) => n.toLowerCase() === nomeTrim.toLowerCase())) {
      setError("nome", { type: "manual", message: `Já existe um produto chamado "${nomeTrim}"` });
      return;
    }

    try {
      const payload: ProdutoRequest = {
        nome: nomeTrim,
        preco: Number(values.preco.replace(",", ".")),
        categoriaId: Number(values.categoriaId),
      };
      await produtoService.atualizar(produto.id, payload);
      toast.success("Produto atualizado!");
      onUpdated();
      onClose();
    } catch (err) {
      toast.error(extractApiError(err, "Falha ao atualizar produto"));
    }
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4
                  transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      style={{ background: "rgba(2,6,23,0.82)", backdropFilter: "blur(8px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={`w-full max-w-lg rounded-2xl glass shadow-2xl p-6 relative
                    transition-all duration-300 ${
                      open
                        ? "scale-100 translate-y-0 opacity-100"
                        : "scale-95 translate-y-4 opacity-0"
                    }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-glow">
              <Pencil size={16} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">Editar produto</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[18rem]">
                {produto?.nome}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="h-8 w-8 rounded-lg flex items-center justify-center
                       hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label className="label">Nome</label>
            <input
              className={`input ${errors.nome ? "border-rose-500" : ""}`}
              {...register("nome", {
                required: "Informe o nome",
                minLength: { value: 3, message: "Mínimo de 3 caracteres" },
              })}
            />
            {errors.nome && <p className="text-xs text-rose-500 mt-1">{errors.nome.message}</p>}
          </div>

          <div>
            <label className="label">Preço (R$)</label>
            <input
              className={`input ${errors.preco ? "border-rose-500" : ""}`}
              inputMode="decimal"
              {...register("preco", {
                required: "Informe o preço",
                validate: (v) => {
                  const n = Number(v.replace(",", "."));
                  if (!Number.isFinite(n)) return "Preço inválido";
                  if (n <= 0) return "Deve ser maior que zero";
                  return true;
                },
              })}
            />
            {errors.preco && <p className="text-xs text-rose-500 mt-1">{errors.preco.message}</p>}
          </div>

          <div>
            <label className="label">Categoria</label>
            <select
              className={`input ${errors.categoriaId ? "border-rose-500" : ""}`}
              {...register("categoriaId", { required: "Selecione uma categoria" })}
            >
              <option value="">Selecione...</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
            {errors.categoriaId && (
              <p className="text-xs text-rose-500 mt-1">{errors.categoriaId.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
            >
              {isSubmitting ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
