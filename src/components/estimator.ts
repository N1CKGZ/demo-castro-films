import {
  DISCIPLINES,
  EXTRA_ADDONS,
  PROJECT_TYPES,
  STUDIO_INFO,
} from '../data/productions';

export interface ProductionQuote {
  projectLabel: string;
  hours: number;
  disciplineLabel: string;
  cameraLabel: string;
  addonLabels: string[];
  estimatedPhotos: number;
  videoLabel: string;
  deliveryDays: number;
  total: number;
  deposit40: number;
}

export interface EstimatorHandle {
  getSummary: () => ProductionQuote;
  buildWhatsAppMessage: (savedTitles: string[]) => string;
}

function formatMXN(value: number): string {
  return `$${Math.round(value).toLocaleString('es-MX')} MXN`;
}

export function initEstimator(
  onQuoteChange: (summary: ProductionQuote) => void,
  onSendToAgenda: (summary: ProductionQuote) => void
): EstimatorHandle {
  const projectTypesBox = document.getElementById('builder-project-types');
  const disciplinesBox = document.getElementById('builder-disciplines');
  const addonsBox = document.getElementById('builder-addons');
  const hoursRange = document.getElementById('builder-hours-range') as HTMLInputElement | null;
  const hoursReadout = document.getElementById('builder-hours-readout');
  const hoursPresetsBox = document.getElementById('builder-hours-presets');

  // Call Sheet elements
  const timelineSvg = document.getElementById('timeline-svg');
  const metricPhotos = document.getElementById('metric-photos');
  const metricVideo = document.getElementById('metric-video');
  const metricDelivery = document.getElementById('metric-delivery');
  const specProject = document.getElementById('spec-project');
  const specHours = document.getElementById('spec-hours');
  const specDiscipline = document.getElementById('spec-discipline');
  const specCrew = document.getElementById('spec-crew');
  const specAddons = document.getElementById('spec-addons');
  const specTotal = document.getElementById('spec-total');
  const specDeposit = document.getElementById('spec-deposit');
  const specNote = document.getElementById('spec-project-note');
  const btnToAgenda = document.getElementById('btn-quote-to-agenda');
  const btnWhatsApp = document.getElementById('btn-quote-whatsapp') as HTMLAnchorElement | null;

  const state = {
    projectId: PROJECT_TYPES[0].id,
    hours: 8,
    disciplineId: 'foto-video-2',
    addons: new Set<string>(['reel-48h']),
  };

  const HOUR_PRESETS = [2, 4, 6, 8, 10, 12];

  const computeSummary = (): ProductionQuote => {
    const project = PROJECT_TYPES.find((p) => p.id === state.projectId) ?? PROJECT_TYPES[0];
    const discipline = DISCIPLINES.find((d) => d.id === state.disciplineId) ?? DISCIPLINES[0];
    const activeAddons = EXTRA_ADDONS.filter((a) => state.addons.has(a.id));

    const addonsPrice = activeAddons.reduce((sum, a) => sum + a.price, 0);
    const addonsDays = activeAddons.reduce((sum, a) => sum + a.extraDays, 0);
    const total = discipline.baseSetupFee + discipline.hourlyRate * state.hours + addonsPrice;
    const deposit40 = Math.round(total * 0.4);

    const estimatedPhotos = discipline.includesPhotos
      ? Math.round(project.basePhotoCountPerHour * state.hours + (state.addons.has('sesion-previa') ? 40 : 0))
      : 0;

    let videoLabel = 'Solo foto';
    if (discipline.includesVideo) {
      videoLabel = state.hours >= 6 ? '4K · 4 min + película' : '4K · Clip 2–3 min';
    }

    const baseDays = discipline.includesVideo ? (state.hours >= 6 ? 10 : 6) : state.hours <= 2 ? 2 : 5;
    const deliveryDays = baseDays + addonsDays;

    return {
      projectLabel: project.label,
      hours: state.hours,
      disciplineLabel: discipline.label,
      cameraLabel: discipline.cameraLabel,
      addonLabels: activeAddons.map((a) => a.label),
      estimatedPhotos,
      videoLabel,
      deliveryDays,
      total,
      deposit40,
    };
  };

  const buildWhatsAppMessage = (savedTitles: string[]): string => {
    const s = computeSummary();
    const lines = [
      `Hola ${STUDIO_INFO.name}, me gustaría cotizar una producción en Chilpancingo:`,
      `• Proyecto: ${s.projectLabel}`,
      `• Cobertura: ${s.hours} horas (${s.disciplineLabel} — ${s.cameraLabel})`,
      `• Extras: ${s.addonLabels.length > 0 ? s.addonLabels.join(', ') : 'Ninguno'}`,
      `• Entregables estimados: ${s.estimatedPhotos > 0 ? `~${s.estimatedPhotos} fotos` : 'Sin foto fija'} · ${s.videoLabel}`,
      `• Presupuesto estimado: ${formatMXN(s.total)} (Apartado 40%: ${formatMXN(s.deposit40)})`,
    ];
    if (savedTitles.length > 0) {
      lines.push(`• Servicios de archivo de interés: ${savedTitles.join(', ')}`);
    }
    lines.push('¿Tienen fecha disponible para agendar cita en estudio?');
    return lines.join('\n');
  };

  const renderTimelineSvg = (hours: number, deliveryDays: number, includesVideo: boolean) => {
    if (!timelineSvg) return;
    const stages = [
      { label: 'PREPROD', sub: 'Guion & luz', pct: 0 },
      { label: 'RODAJE', sub: `${hours} h`, pct: 34 },
      { label: includesVideo ? 'COLOR 4K' : 'RETOQUE', sub: `${Math.max(2, deliveryDays - 2)} d`, pct: 68 },
      { label: 'ENTREGA', sub: `Día ${deliveryDays}`, pct: 100 },
    ];

    const width = 304;
    const y = 26;
    const nodes = stages
      .map((st, idx) => {
        const x = 14 + (st.pct / 100) * (width - 28);
        const fill = idx <= 2 ? '#E6825A' : '#F2EFE9';
        return `
          <g transform="translate(${x}, ${y})">
            <circle r="5.5" fill="#141413" stroke="${fill}" stroke-width="1.8" />
            <circle r="2" fill="${fill}" />
            <text y="-12" text-anchor="${idx === 0 ? 'start' : idx === 3 ? 'end' : 'middle'}" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="#F2EFE9">${st.label}</text>
            <text y="19" text-anchor="${idx === 0 ? 'start' : idx === 3 ? 'end' : 'middle'}" font-family="IBM Plex Mono, monospace" font-size="8" fill="#B4AEA4">${st.sub}</text>
          </g>
        `;
      })
      .join('');

    timelineSvg.innerHTML = `
      <line x1="14" y1="${y}" x2="${width - 14}" y2="${y}" stroke="rgba(242,239,233,0.22)" stroke-width="1.5" />
      <line x1="14" y1="${y}" x2="${width - 14}" y2="${y}" stroke="#E6825A" stroke-width="1.5" stroke-dasharray="4 3" />
      ${nodes}
    `;
  };

  const renderControls = () => {
    if (projectTypesBox) {
      projectTypesBox.innerHTML = '';
      for (const proj of PROJECT_TYPES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card';
        btn.dataset.projectId = proj.id;
        btn.setAttribute('aria-pressed', String(proj.id === state.projectId));
        btn.innerHTML = `
          <span class="choice-title">${proj.label}</span>
          <span class="choice-meta">Sugerido: ${proj.suggestedHours} horas</span>
        `;
        btn.addEventListener('click', () => {
          state.projectId = proj.id;
          state.hours = proj.suggestedHours;
          state.disciplineId = proj.suggestedTier;
          if (hoursRange) hoursRange.value = String(state.hours);
          syncUI();
        });
        projectTypesBox.appendChild(btn);
      }
    }

    if (disciplinesBox) {
      disciplinesBox.innerHTML = '';
      for (const disc of DISCIPLINES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card';
        btn.dataset.disciplineId = disc.id;
        btn.setAttribute('aria-pressed', String(disc.id === state.disciplineId));
        btn.innerHTML = `
          <span class="choice-title">${disc.label}</span>
          <span class="choice-meta">${disc.cameraLabel}</span>
          <span class="choice-detail">${disc.detail}</span>
        `;
        btn.addEventListener('click', () => {
          state.disciplineId = disc.id;
          syncUI();
        });
        disciplinesBox.appendChild(btn);
      }
    }

    if (addonsBox) {
      addonsBox.innerHTML = '';
      for (const addon of EXTRA_ADDONS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-card';
        btn.dataset.addonId = addon.id;
        btn.setAttribute('aria-pressed', String(state.addons.has(addon.id)));
        btn.innerHTML = `
          <span class="choice-title">${addon.label}</span>
          <span class="choice-meta">+${formatMXN(addon.price)}</span>
          <span class="choice-detail">${addon.detail}</span>
        `;
        btn.addEventListener('click', () => {
          if (state.addons.has(addon.id)) {
            state.addons.delete(addon.id);
          } else {
            state.addons.add(addon.id);
          }
          syncUI();
        });
        addonsBox.appendChild(btn);
      }
    }

    if (hoursPresetsBox) {
      hoursPresetsBox.innerHTML = '';
      for (const h of HOUR_PRESETS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn';
        btn.dataset.presetHours = String(h);
        btn.textContent = `${h} h`;
        btn.addEventListener('click', () => {
          state.hours = h;
          if (hoursRange) hoursRange.value = String(h);
          syncUI();
        });
        hoursPresetsBox.appendChild(btn);
      }
    }

    hoursRange?.addEventListener('input', () => {
      state.hours = Number(hoursRange.value);
      syncUI();
    });

    btnToAgenda?.addEventListener('click', () => {
      onSendToAgenda(computeSummary());
    });
  };

  const syncUI = () => {
    projectTypesBox?.querySelectorAll<HTMLButtonElement>('[data-project-id]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.projectId === state.projectId));
    });
    disciplinesBox?.querySelectorAll<HTMLButtonElement>('[data-discipline-id]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.disciplineId === state.disciplineId));
    });
    addonsBox?.querySelectorAll<HTMLButtonElement>('[data-addon-id]').forEach((btn) => {
      const id = btn.dataset.addonId ?? '';
      btn.setAttribute('aria-pressed', String(state.addons.has(id)));
    });
    hoursPresetsBox?.querySelectorAll<HTMLButtonElement>('[data-preset-hours]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.presetHours) === state.hours));
    });

    const summary = computeSummary();
    const projectObj = PROJECT_TYPES.find((p) => p.id === state.projectId);
    const discObj = DISCIPLINES.find((d) => d.id === state.disciplineId);

    if (hoursReadout) hoursReadout.textContent = `${summary.hours} ${summary.hours === 1 ? 'hora' : 'horas'}`;
    if (metricPhotos) {
      metricPhotos.textContent =
        summary.estimatedPhotos > 0 ? `~${summary.estimatedPhotos} fotos` : 'Solo video';
    }
    if (metricVideo) metricVideo.textContent = discObj?.includesVideo ? 'Cine 4K' : 'Foto fija';
    if (metricDelivery) metricDelivery.textContent = `${summary.deliveryDays} días`;

    if (specProject) specProject.textContent = summary.projectLabel;
    if (specHours) specHours.textContent = `${summary.hours} horas continuas`;
    if (specDiscipline) specDiscipline.textContent = summary.disciplineLabel;
    if (specCrew) specCrew.textContent = summary.cameraLabel;
    if (specAddons) {
      specAddons.textContent =
        summary.addonLabels.length > 0 ? `${summary.addonLabels.length} incluidos` : 'Sin extras';
    }
    if (specTotal) specTotal.textContent = formatMXN(summary.total);
    if (specDeposit) {
      specDeposit.textContent = `Apartado 40%: ${formatMXN(summary.deposit40)} · Liquidación contra entrega`;
    }
    if (specNote && projectObj) {
      specNote.textContent = projectObj.note;
    }

    renderTimelineSvg(summary.hours, summary.deliveryDays, Boolean(discObj?.includesVideo));

    if (btnWhatsApp) {
      btnWhatsApp.href = `https://wa.me/${STUDIO_INFO.phoneMobileRaw}?text=${encodeURIComponent(
        buildWhatsAppMessage([])
      )}`;
    }

    onQuoteChange(summary);
  };

  renderControls();
  syncUI();

  return {
    getSummary: computeSummary,
    buildWhatsAppMessage,
  };
}
