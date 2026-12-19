import {
  PORTFOLIO_CATEGORIES,
  PRODUCTIONS,
  type PortfolioCategoryId,
  type ProductionEntry,
} from '../data/productions';
import { Flip, ScrollTrigger } from '../motion/choreography';

export interface ArchiveCallbacks {
  isSelected: (id: string) => boolean;
  onToggleEntry: (entry: ProductionEntry) => void;
}

function formatMXN(value: number): string {
  return `$${value.toLocaleString('es-MX')} MXN`;
}

export function initArchive(callbacks: ArchiveCallbacks): { syncButtons: () => void } {
  const filterBar = document.getElementById('archive-filter-bar');
  const grid = document.getElementById('archive-grid');
  const countEl = document.getElementById('archive-count');
  const liveEl = document.getElementById('archive-live');
  const viewGalleryBtn = document.getElementById('view-gallery-btn');
  const viewIndexBtn = document.getElementById('view-index-btn');

  if (!filterBar || !grid) {
    return { syncButtons: () => {} };
  }

  let activeCategory: PortfolioCategoryId = 'todos';
  let activeView: 'gallery' | 'index' = 'gallery';

  const renderFilters = () => {
    filterBar.innerHTML = '';
    for (const cat of PORTFOLIO_CATEGORIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip';
      btn.textContent = cat.label;
      btn.setAttribute('aria-pressed', String(cat.id === activeCategory));
      btn.addEventListener('click', () => {
        if (activeCategory === cat.id) return;
        activeCategory = cat.id;
        updateFilterState();
        applyFilter();
      });
      filterBar.appendChild(btn);
    }
  };

  const updateFilterState = () => {
    const buttons = Array.from(filterBar.querySelectorAll<HTMLButtonElement>('.filter-chip'));
    PORTFOLIO_CATEGORIES.forEach((cat, idx) => {
      buttons[idx]?.setAttribute('aria-pressed', String(cat.id === activeCategory));
    });
  };

  const setViewMode = (mode: 'gallery' | 'index') => {
    if (activeView === mode) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.reel-card'));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = prefersReduced ? null : Flip.getState(cards);

    activeView = mode;
    grid.dataset.view = mode;
    viewGalleryBtn?.setAttribute('aria-pressed', String(mode === 'gallery'));
    viewIndexBtn?.setAttribute('aria-pressed', String(mode === 'index'));

    if (state) {
      Flip.from(state, {
        duration: 0.42,
        ease: 'power2.out',
        simple: true,
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else {
      ScrollTrigger.refresh();
    }
  };

  viewGalleryBtn?.addEventListener('click', () => setViewMode('gallery'));
  viewIndexBtn?.addEventListener('click', () => setViewMode('index'));

  const buildCard = (entry: ProductionEntry): HTMLElement => {
    const article = document.createElement('article');
    article.className = 'reel-card';
    article.dataset.category = entry.category;
    article.dataset.entryId = entry.id;

    const listHtml = entry.deliverables.map((item) => `<li>${item}</li>`).join('');
    const badgeHtml = entry.badge ? `<span class="reel-badge">${entry.badge}</span>` : '';

    article.innerHTML = `
      <div class="reel-media" data-curtain>
        <img
          src="${entry.image}"
          alt="${entry.imageAlt}"
          width="1040"
          height="780"
          decoding="async"
        />
      </div>
      <div class="reel-body">
        <div class="reel-meta-top">
          <span class="spec-mono">${entry.reelCode} · ${entry.opticsSpec}</span>
          ${badgeHtml}
        </div>
        <h3 class="reel-title">${entry.title}</h3>
        <p class="reel-desc">${entry.summary}</p>
        <ul class="reel-list">${listHtml}</ul>
        <div class="reel-footer">
          <div class="reel-price-group">
            <span class="reel-price">Desde ${formatMXN(entry.startingPrice)}</span>
            <span class="reel-sub">Entrega estimada: ${entry.deliveryDays}</span>
          </div>
          <button
            type="button"
            class="reel-add-btn"
            data-toggle-entry="${entry.id}"
            aria-pressed="false"
          >
            Agregar a mi guion
          </button>
        </div>
      </div>
    `;

    const addBtn = article.querySelector<HTMLButtonElement>('[data-toggle-entry]');
    addBtn?.addEventListener('click', () => {
      callbacks.onToggleEntry(entry);
      syncButtons();
    });

    return article;
  };

  const renderAllCards = () => {
    grid.innerHTML = '';
    for (const entry of PRODUCTIONS) {
      grid.appendChild(buildCard(entry));
    }
    syncButtons();
  };

  const syncButtons = () => {
    const buttons = grid.querySelectorAll<HTMLButtonElement>('[data-toggle-entry]');
    buttons.forEach((btn) => {
      const id = btn.dataset.toggleEntry ?? '';
      const selected = callbacks.isSelected(id);
      btn.setAttribute('aria-pressed', String(selected));
      btn.textContent = selected ? 'En tu guion ✓' : 'Agregar a mi guion';
    });
  };

  const applyFilter = () => {
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.reel-card'));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = prefersReduced ? null : Flip.getState(cards);

    let visibleCount = 0;
    cards.forEach((card) => {
      const matches = activeCategory === 'todos' || card.dataset.category === activeCategory;
      card.hidden = !matches;
      if (matches) visibleCount++;
    });

    if (countEl) {
      countEl.textContent = `${visibleCount} ${visibleCount === 1 ? 'servicio' : 'servicios'}`;
    }
    if (liveEl) {
      const catLabel = PORTFOLIO_CATEGORIES.find((c) => c.id === activeCategory)?.label ?? '';
      liveEl.textContent = `Mostrando ${visibleCount} servicios en ${catLabel}.`;
    }

    if (state) {
      Flip.from(state, {
        duration: 0.45,
        ease: 'power2.out',
        scale: true,
        simple: true,
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else {
      ScrollTrigger.refresh();
    }
  };

  renderFilters();
  renderAllCards();

  return { syncButtons };
}
