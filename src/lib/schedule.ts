import { dayKey, seededRng } from './srs';

export interface ScheduleSettings {
  perDay: number;
  startHour: number;
  endHour: number;
}

/**
 * Horarios al azar para los próximos `days` días.
 * La franja del día se divide en `perDay` tramos iguales y en cada tramo
 * se elige un momento al azar, así las notificaciones quedan repartidas
 * pero no caen siempre a la misma hora.
 *
 * Sin `rng`, los horarios de cada día salen siempre iguales para esos ajustes: al reprogramar
 * no se mueven, y si el plan no cambió no hace falta volver a programar nada.
 */
export function makeSlots(now: number, days: number, s: ScheduleSettings, rng?: () => number): number[] {
  const slots: number[] = [];
  const windowMs = Math.max(1, s.endHour - s.startHour) * 60 * 60 * 1000;
  const slotMs = windowMs / s.perDay;
  for (let d = 0; d < days; d++) {
    const start = new Date(now);
    start.setDate(start.getDate() + d);
    start.setHours(s.startHour, 0, 0, 0);
    const dayRng = rng ?? seededRng(`${dayKey(start.getTime())}|${s.perDay}|${s.startHour}|${s.endHour}`);
    for (let i = 0; i < s.perDay; i++) {
      // Margen del 10 % a cada lado del tramo para que no queden dos pegadas.
      const at = Math.round(start.getTime() + i * slotMs + slotMs * (0.1 + 0.8 * dayRng()));
      if (at > now + 60 * 1000) slots.push(at);
    }
  }
  return slots;
}
