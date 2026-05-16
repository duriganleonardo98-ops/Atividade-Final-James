/**
 * Animações centralizadas para o inventário.
 * Todas as animações de entrada de cards, troca de página e filtro
 * ficam aqui, usando GSAP puro. Nunca animar cards individualmente
 * no componente — deixar sempre o dashboard chamar estas funções.
 */
import gsap from "gsap";

// ─── helpers ──────────────────────────────────────────────────────────────────

function getCards(grid: HTMLElement): HTMLElement[] {
  return Array.from(grid.children) as HTMLElement[];
}

function kill(cards: HTMLElement[]) {
  gsap.killTweensOf(cards);
  gsap.set(cards, { clearProps: "all" });
}

// ─── Entrada inicial ──────────────────────────────────────────────────────────
/**
 * Usado no primeiro carregamento e após refresh manual.
 * Cards sobem do chão com um bounce elástico, em onda da esquerda → direita.
 */
export function animateCardsEntry(grid: HTMLElement) {
  const cards = getCards(grid);
  if (!cards.length) return;
  kill(cards);

  gsap.fromTo(
    cards,
    {
      opacity: 0,
      y: 60,
      scale: 0.84,
      rotationX: 22,
      transformPerspective: 800,
      transformOrigin: "center bottom",
    },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      rotationX: 0,
      duration: 0.8,
      ease: "back.out(1.5)",
      stagger: {
        each: 0.09,
        from: "start",
        grid: "auto",
        axis: "x", // onda coluna a coluna
      },
      clearProps: "transform,opacity",
    }
  );
}

// ─── Troca de página ──────────────────────────────────────────────────────────
/**
 * Usado ao clicar nos botões de paginação.
 * direction = 1  → avança (cards entram da direita)
 * direction = -1 → volta  (cards entram da esquerda)
 * Efeito 3D de flip lateral com perspectiva por card.
 */
export function animatePageChange(grid: HTMLElement, direction: 1 | -1) {
  const cards = getCards(grid);
  if (!cards.length) return;
  kill(cards);

  gsap.fromTo(
    cards,
    {
      opacity: 0,
      x: direction * 130,
      rotationY: direction * 20,
      scale: 0.88,
      transformPerspective: 1000,
    },
    {
      opacity: 1,
      x: 0,
      rotationY: 0,
      scale: 1,
      duration: 0.72,
      ease: "expo.out",
      stagger: {
        each: 0.055,
        from: direction === 1 ? "start" : "end",
      },
      clearProps: "transform,opacity",
    }
  );
}

// ─── Mudança de filtro ────────────────────────────────────────────────────────
/**
 * Usado ao trocar a categoria no select.
 * Cards caem do topo como venezianas se abrindo,
 * em cascata coluna por coluna da esquerda para direita.
 */
export function animateFilterChange(grid: HTMLElement) {
  const cards = getCards(grid);
  if (!cards.length) return;
  kill(cards);

  gsap.fromTo(
    cards,
    {
      opacity: 0,
      scaleY: 0.45,
      scaleX: 0.92,
      y: -28,
      transformOrigin: "top center",
    },
    {
      opacity: 1,
      scaleY: 1,
      scaleX: 1,
      y: 0,
      duration: 0.62,
      ease: "back.out(2)",
      stagger: {
        each: 0.07,
        from: "start",
        grid: "auto",
        axis: "y", // cascata linha a linha
      },
      clearProps: "transform,opacity",
    }
  );
}

// ─── Exclusão de card ─────────────────────────────────────────────────────────
/**
 * Usado ao confirmar a exclusão de um produto.
 * Card implode para dentro e sobe levemente antes de sumir.
 */
export function animateCardDelete(card: HTMLElement, onComplete: () => void) {
  gsap.killTweensOf(card);
  gsap.to(card, {
    opacity: 0,
    scale: 0.8,
    y: -24,
    rotationX: -20,
    transformPerspective: 600,
    duration: 0.4,
    ease: "power3.in",
    onComplete,
    clearProps: "transform,opacity",
  });
}
