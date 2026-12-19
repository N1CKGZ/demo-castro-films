import { STUDIO_INFO, type ProductionEntry } from '../data/productions';
import type { ProductionQuote } from './estimator';
import { createFocusTrap, type FocusTrapHandle } from './focusTrap';
import type { MotionController } from '../motion/choreography';

export interface DrawersHandle {
  openProduction: () => void;
  updateProduction: (entries: ProductionEntry[], quote: ProductionQuote, waMessage: string) => void;
}

export function initDrawers(
  motion: MotionController,
  onRemoveEntry: (entryId: string) => void,
  onGoToAgenda: () => void
): DrawersHandle {
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileBackdrop = document.getElementById('mobile-nav-dialog');
  const mobileClose = document.getElementById('mobile-nav-close');
  const mobileLinks = mobileBackdrop?.querySelectorAll<HTMLAnchorElement>('.mobile-nav-link');

  const prodBtn = document.getElementById('header-production-btn');
  const prodBadge = document.getElementById('header-production-count');
  const prodBackdrop = document.getElementById('production-dialog');
  const prodClose = document.getElementById('production-close');
  const prodBody = document.getElementById('production-body');
  const prodWaLink = document.getElementById('production-wa-link') as HTMLAnchorElement | null;
  const prodAgendaBtn = document.getElementById('production-agenda-btn');

  let mobileTrap: FocusTrapHandle | null = null;
  let prodTrap: FocusTrapHandle | null = null;

  const setOpen = (
    backdrop: HTMLElement | null,
    trigger: HTMLElement | null,
    trap: FocusTrapHandle | null,
    open: boolean
  ) => {
    if (!backdrop) return;
    backdrop.dataset.open = String(open);
    backdrop.setAttribute('aria-hidden', String(!open));
    trigger?.setAttribute('aria-expanded', String(open));
    if (open) {
      motion.pauseScroll();
      document.body.style.overflow = 'hidden';
      trap?.activate();
    } else {
      document.body.style.overflow = '';
      motion.resumeScroll();
      trap?.deactivate();
    }
  };

  if (mobileBackdrop) {
    mobileTrap = createFocusTrap(mobileBackdrop, () =>
      setOpen(mobileBackdrop, mobileBtn, mobileTrap, false)
    );
    mobileBtn?.addEventListener('click', () =>
      setOpen(mobileBackdrop, mobileBtn, mobileTrap, true)
    );
    mobileClose?.addEventListener('click', () =>
      setOpen(mobileBackdrop, mobileBtn, mobileTrap, false)
    );
    mobileBackdrop.addEventListener('click', (e) => {
      if (e.target === mobileBackdrop) setOpen(mobileBackdrop, mobileBtn, mobileTrap, false);
    });
    mobileLinks?.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        setOpen(mobileBackdrop, mobileBtn, mobileTrap, false);
        if (href?.startsWith('#')) {
          const target = document.querySelector<HTMLElement>(href);
          if (target) {
            e.preventDefault();
            motion.scrollToElement(target);
          }
        }
      });
    });
  }

  if (prodBackdrop) {
    prodTrap = createFocusTrap(prodBackdrop, () =>
      setOpen(prodBackdrop, prodBtn, prodTrap, false)
    );
    prodBtn?.addEventListener('click', () => setOpen(prodBackdrop, prodBtn, prodTrap, true));
    prodClose?.addEventListener('click', () => setOpen(prodBackdrop, prodBtn, prodTrap, false));
    prodBackdrop.addEventListener('click', (e) => {
      if (e.target === prodBackdrop) setOpen(prodBackdrop, prodBtn, prodTrap, false);
    });
    prodAgendaBtn?.addEventListener('click', () => {
      setOpen(prodBackdrop, prodBtn, prodTrap, false);
      onGoToAgenda();
    });
  }

  const updateProduction = (
    entries: ProductionEntry[],
    quote: ProductionQuote,
    waMessage: string
  ) => {
    if (prodBadge) {
      prodBadge.textContent = String(entries.length);
      prodBadge.dataset.empty = String(entries.length === 0);
    }
    if (prodBtn) {
      prodBtn.setAttribute(
        'aria-label',
        `Abrir guion de producción, ${entries.length} servicios guardados`
      );
    }

    if (prodBody) {
      const entriesHtml =
        entries.length > 0
          ? entries
              .map(
                (entry) => `
            <div class="tray-item">
              <div>
                <div class="spec-mono">${entry.reelCode} · Desde $${entry.startingPrice.toLocaleString('es-MX')} MXN</div>
                <strong style="display:block; margin-top:0.2rem; font-size:0.94rem;">${entry.title}</strong>
              </div>
              <button
                type="button"
                class="tray-item-remove"
                data-remove-entry="${entry.id}"
                aria-label="Quitar ${entry.title}"
              >
                ×
              </button>
            </div>
          `
              )
              .join('')
          : `<p class="reel-desc">Aún no has guardado servicios específicos del archivo. Puedes marcar referencias en <strong>Archivo</strong> o enviar directamente tu cotización base.</p>`;

      prodBody.innerHTML = `
        <div class="info-card" style="padding:1rem 1.1rem;">
          <span class="info-key">Hoja de producción en curso</span>
          <strong style="font-family:var(--font-display); font-size:1.22rem;">${quote.projectLabel} · ${quote.hours} horas</strong>
          <span class="spec-mono">${quote.disciplineLabel} · ${quote.cameraLabel}</span>
          <span class="spec-mono" style="color:var(--accent-amber-deep); font-weight:600;">
            Estimado: $${quote.total.toLocaleString('es-MX')} MXN (Apartado 40%: $${quote.deposit40.toLocaleString('es-MX')})
          </span>
        </div>
        <div>
          <span class="info-key" style="display:block; margin-bottom:0.65rem;">Servicios guardados del archivo (${entries.length})</span>
          <div style="display:flex; flex-direction:column; gap:0.6rem;">
            ${entriesHtml}
          </div>
        </div>
      `;

      prodBody.querySelectorAll<HTMLButtonElement>('[data-remove-entry]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.removeEntry;
          if (id) onRemoveEntry(id);
        });
      });
    }

    if (prodWaLink) {
      prodWaLink.href = `https://wa.me/${STUDIO_INFO.phoneMobileRaw}?text=${encodeURIComponent(waMessage)}`;
    }
  };

  return {
    openProduction: () => setOpen(prodBackdrop, prodBtn, prodTrap, true),
    updateProduction,
  };
}
