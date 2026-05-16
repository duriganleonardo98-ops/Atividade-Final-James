import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import toast from "react-hot-toast";
import { ChevronLeft, ChevronRight, Filter, Package, RefreshCw, Search, Tag } from "lucide-react";

import { Navbar } from "../components/Navbar";
import { ProdutoCard } from "../components/ProdutoCard";
import { ProdutoFormModal } from "../components/ProdutoFormModal";
import { ProdutoEditModal } from "../components/ProdutoEditModal";
import { CategoriaModal } from "../components/CategoriaModal";
import { animateCardsEntry, animatePageChange, animateFilterChange } from "../animations/inventario";
import { categoriaService, produtoService } from "../services/inventario";
import { extractApiError } from "../services/api";
import type { Categoria, Produto } from "../types";

const PAGE_SIZE = 8;

export default function DashboardPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingProduto, setEditingProduto] = useState<Produto | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const statsRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // Tracks what kind of animation to play when the next load finishes
  const pendingAnimRef = useRef<"entry" | "page" | "filter">("entry");
  const pageDirRef = useRef<1 | -1>(1);

  const goToPage = (page: number) => {
    pageDirRef.current = page > currentPage ? 1 : -1;
    pendingAnimRef.current = "page";
    setCurrentPage(page);
  };

  const carregarCategorias = useCallback(async () => {
    try {
      const r = await categoriaService.listar(0, 200);
      setCategorias(r.content);
    } catch (err) {
      toast.error(extractApiError(err, "Falha ao carregar categorias"));
    }
  }, []);

  const carregarProdutos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = filtroCategoria
        ? await produtoService.listarPorCategoria(Number(filtroCategoria), currentPage, PAGE_SIZE)
        : await produtoService.listar(currentPage, PAGE_SIZE);
      setProdutos(r.content);
      setTotalPages(r.totalPages);
      setTotalElements(r.totalElements);
    } catch (err) {
      const msg = extractApiError(err, "Falha ao carregar produtos");
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [filtroCategoria, currentPage]);

  const handleCategoriaChange = (val: string) => {
    pendingAnimRef.current = "filter";
    setFiltroCategoria(val);
    setBusca("");
    setCurrentPage(0);
  };

  useEffect(() => { carregarCategorias(); }, [carregarCategorias]);
  useEffect(() => { carregarProdutos(); }, [carregarProdutos]);

  // Fire the correct animation after data loads and cards are in the DOM.
  // Uses rAF so the browser has painted the new cards before GSAP reads positions.
  useEffect(() => {
    if (loading || !gridRef.current) return;

    const grid = gridRef.current;
    const type = pendingAnimRef.current;
    const dir = pageDirRef.current;
    pendingAnimRef.current = "entry"; // reset for next action

    const raf = requestAnimationFrame(() => {
      if (!grid.children.length) return;
      if (type === "page") {
        animatePageChange(grid, dir);
      } else if (type === "filter") {
        animateFilterChange(grid);
      } else {
        animateCardsEntry(grid);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [loading]);

  useEffect(() => {
    if (!statsRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(Array.from(statsRef.current?.children ?? []), {
        opacity: 0, y: 14, duration: 0.5, ease: "power3.out", stagger: 0.07,
      });
    }, statsRef);
    return () => ctx.revert();
  }, []);

  // When user types in search, kill any in-progress GSAP tweens so cards
  // don't remain stuck at opacity:0 mid-animation.
  useEffect(() => {
    if (!gridRef.current) return;
    const cards = Array.from(gridRef.current.children) as HTMLElement[];
    gsap.killTweensOf(cards);
    gsap.set(cards, { clearProps: "all" });
  }, [busca]);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await produtoService.deletar(id);
      toast.success("Produto removido");
      if (produtos.length === 1 && currentPage > 0) {
        setCurrentPage((p) => p - 1);
      } else {
        await carregarProdutos();
      }
    } catch (err) {
      toast.error(extractApiError(err, "Falha ao remover produto"));
    } finally {
      setDeletingId(null);
    }
  };

  // FTS client-side sobre a página atual
  const produtosVisiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return produtos;
    return produtos.filter((p) => p.nome.toLowerCase().includes(termo));
  }, [produtos, busca]);

  const produtosNomes = useMemo(() => produtos.map((p) => p.nome), [produtos]);

  return (
    <div className="h-screen flex flex-col overflow-hidden relative">
      <div className="aurora" aria-hidden />
      <Navbar />

      <main className="flex-1 flex flex-col min-h-0 overflow-hidden px-4 sm:px-6 lg:px-8 pt-4 pb-3 gap-3">

        {/* Linha 1 — título + ações */}
        <div className="shrink-0 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-600 dark:text-brand-300 leading-none mb-0.5">Painel</p>
            <h1 className="text-xl font-extrabold tracking-tight leading-tight">Produtos</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => { carregarCategorias(); carregarProdutos(); }}
              className="btn-ghost border border-slate-200 dark:border-slate-700 h-9 text-sm px-3"
            >
              <RefreshCw size={14} />
              <span className="hidden sm:inline">Recarregar</span>
            </button>
            <CategoriaModal categorias={categorias} onRefresh={carregarCategorias} />
            <ProdutoFormModal
              categorias={categorias}
              produtosNomes={produtosNomes}
              onCreated={() => { setCurrentPage(0); carregarProdutos(); }}
              onRefreshCategorias={carregarCategorias}
            />
          </div>
        </div>

        {/* Linha 2 — stats (2 cards) */}
        <div ref={statsRef} className="shrink-0 grid grid-cols-2 gap-3">
          <div className="card px-4 py-3 flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-300 flex items-center justify-center shrink-0">
              <Package size={15} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Total de produtos</p>
              <p className="text-2xl font-bold leading-tight">{totalElements}</p>
            </div>
          </div>
          <div className="card px-4 py-3 flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
              <Tag size={15} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Categorias</p>
              <p className="text-2xl font-bold leading-tight">{categorias.length}</p>
            </div>
          </div>
        </div>

        {/* Linha 3 — filtros */}
        <div className="shrink-0 flex gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              className="input pl-9 h-9 text-sm w-full"
              placeholder="Buscar por nome..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <div className="relative shrink-0 w-44 sm:w-52">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <select
              className="input pl-9 h-9 text-sm w-full appearance-none pr-8"
              value={filtroCategoria}
              onChange={(e) => handleCategoriaChange(e.target.value)}
            >
              <option value="">Todas as categorias</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Linha 4 — grid de cards */}
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-visible">
          {loading ? (
            <SkeletonGrid />
          ) : error ? (
            <ErrorState message={error} onRetry={carregarProdutos} />
          ) : produtosVisiveis.length === 0 ? (
            <EmptyState hasCategories={categorias.length > 0} />
          ) : (
            <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {produtosVisiveis.map((p, i) => (
                <ProdutoCard
                  key={p.id}
                  produto={p}
                  index={i}
                  onDelete={handleDelete}
                  onEdit={setEditingProduto}
                  deleting={deletingId === p.id}
                />
              ))}
            </div>
          )}
        </div>

        {/* Linha 5 — paginação */}
        {totalPages > 1 && (
          <div className="shrink-0 flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => goToPage(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0 || loading}
              className="btn-ghost h-8 w-8 p-0 disabled:opacity-30"
              aria-label="Página anterior"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goToPage(i)}
                disabled={loading}
                className={`h-8 min-w-[2rem] px-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  i === currentPage
                    ? "bg-brand-600 text-white shadow-glow scale-110"
                    : "btn-ghost"
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              type="button"
              onClick={() => goToPage(Math.min(totalPages - 1, currentPage + 1))}
              disabled={currentPage >= totalPages - 1 || loading}
              className="btn-ghost h-8 w-8 p-0 disabled:opacity-30"
              aria-label="Próxima página"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}

      </main>

      <ProdutoEditModal
        produto={editingProduto}
        categorias={categorias}
        produtosNomes={produtosNomes}
        onClose={() => setEditingProduto(null)}
        onUpdated={carregarProdutos}
      />
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {Array.from({ length: PAGE_SIZE }).map((_, i) => (
        <div key={`sk-${i}`} className="card p-5 animate-pulse">
          <div className="h-3.5 w-2/3 bg-slate-300/50 dark:bg-slate-700/50 rounded mb-4" />
          <div className="h-8 w-1/2 bg-slate-300/50 dark:bg-slate-700/50 rounded mb-5" />
          <div className="h-5 w-20 bg-slate-300/50 dark:bg-slate-700/50 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ hasCategories }: { hasCategories: boolean }) {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="text-center">
        <Package className="mx-auto mb-3 text-slate-400" size={32} />
        <h3 className="text-base font-bold">Nenhum produto encontrado</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {hasCategories
            ? "Cadastre um produto ou ajuste o filtro."
            : 'Crie uma categoria primeiro com o botão "Categorias".'}
        </p>
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="text-center">
        <p className="text-rose-500 font-bold mb-2">Erro ao carregar</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{message}</p>
        <button type="button" onClick={onRetry} className="btn-primary mt-4 text-sm">
          <RefreshCw size={14} /> Tentar novamente
        </button>
      </div>
    </div>
  );
}
