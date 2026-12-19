import { STUDIO_INFO } from '../data/productions';
import type { ProductionQuote } from './estimator';

export interface SchedulerHandle {
  preloadFromQuote: (summary: ProductionQuote, savedTitles: string[]) => void;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function nextOpenDay(fromDate: Date): Date {
  const dt = new Date(fromDate);
  dt.setDate(dt.getDate() + 1);
  // Skip Sunday (0) because studio is closed Sundays
  if (dt.getDay() === 0) {
    dt.setDate(dt.getDate() + 1);
  }
  return dt;
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function buildIcsContent(params: {
  title: string;
  description: string;
  dateIso: string;
  timeHHMM: string;
  durationMin: number;
}): string {
  const [y, m, d] = params.dateIso.split('-').map(Number);
  const [hh, mm] = params.timeHHMM.split(':').map(Number);
  const start = new Date(y, m - 1, d, hh, mm);
  const end = new Date(start.getTime() + params.durationMin * 60_000);

  const fmt = (dt: Date) =>
    `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Castro Films//Chilpancingo//ES',
    'BEGIN:VEVENT',
    `UID:castrofilms-${Date.now()}@chilpancingo.mx`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${params.title}`,
    `LOCATION:${STUDIO_INFO.addressFull}`,
    `DESCRIPTION:${params.description.replace(/\n/g, '\\n')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function initScheduler(): SchedulerHandle {
  const form = document.getElementById('agenda-form') as HTMLFormElement | null;
  const nameInput = document.getElementById('agenda-name') as HTMLInputElement | null;
  const phoneInput = document.getElementById('agenda-phone') as HTMLInputElement | null;
  const shootDateInput = document.getElementById('agenda-shoot-date') as HTMLInputElement | null;
  const visitDateInput = document.getElementById('agenda-visit-date') as HTMLInputElement | null;
  const slotGrid = document.getElementById('agenda-slot-grid');
  const closedNotice = document.getElementById('agenda-closed-notice');
  const slotHint = document.getElementById('agenda-slot-hint');
  const notesInput = document.getElementById('agenda-notes') as HTMLTextAreaElement | null;
  const errorEl = document.getElementById('agenda-error');
  const feedbackEl = document.getElementById('agenda-feedback');

  if (!form || !slotGrid || !visitDateInput || !shootDateInput) {
    return { preloadFromQuote: () => {} };
  }

  let selectedSlot = '';

  const today = new Date();
  const firstOpen = nextOpenDay(today);
  const defaultShoot = new Date(today);
  defaultShoot.setDate(today.getDate() + 15);

  visitDateInput.min = toIsoDate(firstOpen);
  visitDateInput.value = toIsoDate(firstOpen);
  shootDateInput.min = toIsoDate(firstOpen);
  shootDateInput.value = toIsoDate(defaultShoot);

  const renderSlotsForDate = (isoDate: string) => {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const dayRule = STUDIO_INFO.scheduleByDay[dt.getDay()];

    slotGrid.innerHTML = '';
    selectedSlot = '';

    if (!dayRule) {
      if (closedNotice) closedNotice.hidden = false;
      if (slotHint) {
        slotHint.textContent =
          'Los domingos el estudio permanece cerrado (solo cubrimos eventos ya agendados). Elige de lunes a sábado.';
      }
      return;
    }

    if (closedNotice) closedNotice.hidden = true;

    const slots: string[] = [];
    for (let mins = dayRule.open + 30; mins <= dayRule.close - 60; mins += 90) {
      const hh = Math.floor(mins / 60);
      const mm = mins % 60;
      slots.push(`${pad(hh)}:${pad(mm)}`);
    }

    if (slotHint) {
      slotHint.textContent = `${dayRule.label}: estudio abierto 09:00 a 20:00 h en Av. Ignacio Ramírez #75, Cuauhtémoc Sur.`;
    }

    slots.forEach((slot, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn';
      btn.textContent = `${slot} h`;
      const isDefault = idx === 1 || (slots.length === 1 && idx === 0);
      if (isDefault) selectedSlot = slot;
      btn.setAttribute('aria-pressed', String(isDefault));

      btn.addEventListener('click', () => {
        selectedSlot = slot;
        slotGrid.querySelectorAll<HTMLButtonElement>('.slot-btn').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
      });
      slotGrid.appendChild(btn);
    });
  };

  renderSlotsForDate(visitDateInput.value);
  visitDateInput.addEventListener('change', () => {
    if (visitDateInput.value) {
      renderSlotsForDate(visitDateInput.value);
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }

    const clientName = nameInput?.value.trim() ?? '';
    const clientPhone = phoneInput?.value.trim() ?? '';
    const shootDate = shootDateInput.value;
    const visitDate = visitDateInput.value;
    const notes = notesInput?.value.trim() ?? '';

    if (!clientName || clientPhone.replace(/\D/g, '').length < 10) {
      if (errorEl) {
        errorEl.textContent = 'Escribe tu nombre completo y un teléfono de 10 dígitos para confirmar.';
        errorEl.hidden = false;
      }
      return;
    }

    if (!shootDate || !visitDate || !selectedSlot) {
      if (errorEl) {
        errorEl.textContent = 'Elige un día hábil (lunes a sábado) y un horario disponible para tu cita en estudio.';
        errorEl.hidden = false;
      }
      return;
    }

    const summaryText = [
      `Solicitud de cita en estudio — ${STUDIO_INFO.name}`,
      `Nombre: ${clientName}`,
      `Teléfono: ${clientPhone}`,
      `Fecha tentativa de sesión/evento: ${formatReadableDate(shootDate)}`,
      `Cita en estudio (Ignacio Ramírez #75): ${formatReadableDate(visitDate)} a las ${selectedSlot} h`,
      notes ? `Detalles de producción:\n${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = `https://wa.me/${STUDIO_INFO.phoneMobileRaw}?text=${encodeURIComponent(summaryText)}`;
    const mailUrl = `mailto:${STUDIO_INFO.email}?subject=${encodeURIComponent(
      `Cita y cotización — ${clientName}`
    )}&body=${encodeURIComponent(summaryText)}`;

    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.innerHTML = `
        <div>
          <strong>Cita en estudio lista para ${clientName}</strong>
          <p class="spec-mono" style="margin-top:0.3rem; color:var(--ink-muted);">
            Visita: ${formatReadableDate(visitDate)} · ${selectedSlot} h · Proyecto: ${formatReadableDate(shootDate)}
          </p>
        </div>
        <div class="agenda-feedback-actions">
          <a class="btn btn-primary" href="${waUrl}" target="_blank" rel="noopener noreferrer">
            Confirmar por WhatsApp
          </a>
          <a class="btn btn-secondary" href="${mailUrl}">
            Enviar por correo
          </a>
          <button type="button" class="btn btn-secondary" id="btn-download-ics">
            Guardar cita (.ics)
          </button>
        </div>
      `;

      const icsBtn = document.getElementById('btn-download-ics');
      icsBtn?.addEventListener('click', () => {
        const ics = buildIcsContent({
          title: `Cita de producción — ${STUDIO_INFO.name}`,
          description: summaryText,
          dateIso: visitDate,
          timeHHMM: selectedSlot,
          durationMin: 45,
        });
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cita-castro-films.ics';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }
  });

  return {
    preloadFromQuote(summary: ProductionQuote, savedTitles: string[]) {
      if (notesInput) {
        const extras = summary.addonLabels.length > 0 ? ` Extras: ${summary.addonLabels.join(', ')}.` : '';
        const saved = savedTitles.length > 0 ? `\nServicios de archivo: ${savedTitles.join(', ')}` : '';
        notesInput.value = `${summary.projectLabel} · ${summary.hours} horas (${summary.disciplineLabel} — ${summary.cameraLabel}).${extras} Presupuesto estimado: $${summary.total.toLocaleString('es-MX')} MXN.${saved}`;
      }
      nameInput?.focus();
    },
  };
}
