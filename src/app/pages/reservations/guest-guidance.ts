import { PreparationStatus } from '../../api/unit-profile';

/**
 * Mensaje de acompañamiento para el huésped (vista Cliente).
 *
 * Se deriva SOLO del estado de la reserva (`status`) y de la preparación de la
 * cabaña (`preparationStatus`). La preparación es operativa interna: al huésped
 * se le comunica el resultado ("listo para tu llegada"), nunca sus etapas.
 *
 * Las fechas se formatean sobre el string ISO (YYYY-MM-DD) y no con `new Date`,
 * para que la zona horaria del navegador no desplace el día.
 */
export function guestGuidance(status: string, preparation: PreparationStatus, checkInDate: string): string {
  const checkIn = formatCheckIn(checkInDate);
  const arrival = checkIn ? ` el ${checkIn}` : '';

  switch (status.toUpperCase()) {
    case 'CREADA':
      return 'Reserva registrada. La recepción la está revisando: en cuanto la confirme, la verás como confirmada.';
    case 'CONFIRMADA':
      return preparation === 'READY'
        ? `¡Tu cabaña está lista! Te esperamos${arrival}.`
        : `Reserva confirmada: te esperamos${arrival}. La recepción está preparando tu cabaña.`;
    case 'CHECKIN_PENDIENTE':
      return preparation === 'READY'
        ? `Tu cabaña está lista. Cuando llegues, la recepción hará tu check-in${arrival}.`
        : `Check-in pendiente: acércate a recepción al llegar${arrival}.`;
    case 'EN_ESTADIA':
      return 'Estás en estadía. Cualquier requerimiento, avísale a la recepción.';
    case 'CHECKOUT':
      return 'Estadía finalizada. ¡Gracias por preferir AndesStay!';
    case 'CANCELADA':
      return 'Reserva cancelada. Si fue un error, contáctate con la recepción.';
    default:
      return '';
  }
}

/** `2026-12-20` -> `20-12-2026`. Devuelve '' si la fecha no viene en formato ISO. */
function formatCheckIn(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec((value || '').trim());
  if (!match) {
    return '';
  }
  const [, year, month, day] = match;
  return `${day}-${month}-${year}`;
}
