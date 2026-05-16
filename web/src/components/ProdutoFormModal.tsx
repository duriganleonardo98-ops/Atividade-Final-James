import { createPortal } from "react-dom";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, X, PackagePlus, RefreshCw, AlertTriangle } from "lucide-react";
import type { Categoria, ProdutoRequest } from "../types";
import { produtoService } from "../services/inventario";
import { extractApiError } from "../services/api";

interface Props {
  categorias: Categoria[];
  produtosNomes: string[];
  onCreated: () => void;
  onRefreshCategorias: () => void;
}

interface FormValues {
  nome: string;
  preco: string;
  categoriaId: string;
}

export function ProdutoFormModal({ categorias, produtosNomes, onCreated, onRefreshCategorias }: Props) {
  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: { nome: "", preco: "", categoriaId: "" },
  });

  const handleOpen = () => {
    reset();
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    reset();
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const nomeTrim = values.nome.trim();
      const isDuplicate = produtosNomes.some(
        (n) => n.toLowerCase() === nomeTrim.toLowerCase()
      );
      if (isDuplicate) {
        setError("nome", { type: "manual", message: `Já existe um produto chamado "${nomeTrim}"` });
        return;
      }
      const payload: ProdutoRequest = {
        nome: nomeTrim,
        preco: Number(values.preco.replace(",", ".")),
        categoriaId: Number(values.categoriaId),
      };
      await produtoService.criar(payload);
      toast.success("Produto cadastrado!");
      onCreated();
      handleClose();
    } catch (err) {
      toast.error(extractApiError(err, "Falha ao cadastrar produto"));
    }
  };

  return (
    <>
      <button type="button" className="btn-primary h-9 text-sm px-4" onClick={handleOpen}>
        <Plus size={15} /> Novo produto
      </button>

      {createPortal(
        <div
          className={`fixed inset-0 z-[9999] flex items-center justify-center p-4
                      transition-opacity duration-200 ${
                        open ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
          style={{ background: "rgba(2,6,23,0.78)", backdropFilter: "blur(6px)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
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
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center shadow-glow">
                  <PackagePlus size={17} className="text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight">Novo produto</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Preencha os campos abaixo</p>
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

            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              {/* Nome */}
              <div>
                <label className="label">Nome</label>
                <input
                  className={`input ${errors.nome ? "border-rose-500" : ""}`}
                  placeholder="Ex: Teclado Mecânico RGB"
                  {...register("nome", {
                    required: "Informe o nome",
                    minLength: { value: 3, message: "Mínimo de 3 caracteres" },
                  })}
                />
                {errors.nome && <p className="text-xs text-rose-500 mt-1">{errors.nome.message}</p>}
              </div>

              {/* Preço */}
              <div>
                <label className="label">Preço (R$)</label>
                <input
                  className={`input ${errors.preco ? "border-rose-500" : ""}`}
                  inputMode="decimal"
                  placeholder="Ex: 250.00"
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

              {/* Categoria */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0">Categoria</label>
                  <button
                    type="button"
                    onClick={onRefreshCategorias}
                    className="flex items-center gap-1 text-xs text-brand-600 dark:text-brand-300 hover:underline"
                  >
                    <RefreshCw size={11} /> Atualizar lista
                  </button>
                </div>

                {categorias.length === 0 ? (
                  <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2.5 flex items-start gap-2">
                    <AlertTriangle size={15} className="text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      Nenhuma categoria cadastrada. Feche este modal e use o botão{" "}
                      <strong>Categorias</strong> para criar uma antes de cadastrar produtos.
                    </p>
                  </div>
                ) : (
                  <select
                    className={`input ${errors.categoriaId ? "border-rose-500" : ""}`}
                    {...register("categoriaId", { required: "Selecione uma categoria" })}
                  >
                    <option value="">Selecione uma categoria...</option>
                    {categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                )}
                {errors.categoriaId && (
                  <p className="text-xs text-rose-500 mt-1">{errors.categoriaId.message}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={handleClose} className="btn-ghost">
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || categorias.length === 0}
                  className="btn-primary"
                >
                  {isSubmitting ? "Salvando..." : "Cadastrar"}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
