import '@fontsource-variable/archivo';
import '@fontsource-variable/public-sans';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';

import {
  ArrowRight,
  Calendar,
  Film,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
  createIcons,
} from 'lucide';

import type { ProductionEntry } from './data/productions';
import { initArchive } from './components/archive';
import { initDrawers } from './components/drawers';
import { initEstimator, type ProductionQuote } from './components/estimator';
import { initScheduler } from './components/scheduler';
import { initMotion } from './motion/choreography';

document.addEventListener('DOMContentLoaded', () => {
  createIcons({
    icons: {
      ArrowRight,
      Calendar,
      Film,
      Mail,
      MapPin,
      Menu,
      Phone,
      X,
    },
  });

  const motion = initMotion();
  const savedEntries = new Map<string, ProductionEntry>();
  const scheduler = initScheduler();

  let latestQuote: ProductionQuote | null = null;
  let syncArchiveButtons: () => void = () => {};
  let estimatorRef: ReturnType<typeof initEstimator> | null = null;

  const syncAll = () => {
    if (!latestQuote || !estimatorRef) return;
    const entryList = Array.from(savedEntries.values());
    const entryTitles = entryList.map((e) => e.title);
    drawers.updateProduction(
      entryList,
      latestQuote,
      estimatorRef.buildWhatsAppMessage(entryTitles)
    );
  };

  const navigateToAgendaWithQuote = () => {
    if (latestQuote) {
      const titles = Array.from(savedEntries.values()).map((e) => e.title);
      scheduler.preloadFromQuote(latestQuote, titles);
    }
    const agendaSection = document.getElementById('agenda');
    if (agendaSection) {
      motion.scrollToElement(agendaSection);
    }
  };

  const drawers = initDrawers(
    motion,
    (entryId) => {
      savedEntries.delete(entryId);
      syncArchiveButtons();
      syncAll();
    },
    navigateToAgendaWithQuote
  );

  estimatorRef = initEstimator(
    (summary) => {
      latestQuote = summary;
      syncAll();
    },
    () => {
      navigateToAgendaWithQuote();
    }
  );

  const archive = initArchive({
    isSelected: (id) => savedEntries.has(id),
    onToggleEntry: (entry) => {
      if (savedEntries.has(entry.id)) {
        savedEntries.delete(entry.id);
      } else {
        savedEntries.set(entry.id, entry);
      }
      syncAll();
    },
  });
  syncArchiveButtons = archive.syncButtons;

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    if (anchor.classList.contains('mobile-nav-link')) return;
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector<HTMLElement>(href);
      if (target) {
        e.preventDefault();
        motion.scrollToElement(target);
      }
    });
  });

  latestQuote = estimatorRef.getSummary();
  syncAll();
  motion.refresh();
});
