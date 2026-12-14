import { guestGuidance } from './guest-guidance';

describe('guestGuidance', () => {
  it('CREADA invita a esperar la confirmación de recepción', () => {
    expect(guestGuidance('CREADA', 'NONE', '2026-12-20')).toContain('está revisando');
  });

  it('CONFIRMADA con preparación pendiente informa que se está preparando la cabaña', () => {
    const text = guestGuidance('CONFIRMADA', 'PENDING', '2026-12-20');
    expect(text).toContain('Reserva confirmada');
    expect(text).toContain('20-12-2026');
  });

  it('CONFIRMADA con cabaña lista avisa que está lista, sin exponer estados internos', () => {
    const text = guestGuidance('CONFIRMADA', 'READY', '2026-12-20');
    expect(text).toContain('lista');
    expect(text).not.toContain('PENDING');
    expect(text).not.toContain('IN_PROGRESS');
  });

  it('formatea el check-in sin desplazar el día por zona horaria', () => {
    expect(guestGuidance('CHECKIN_PENDIENTE', 'NONE', '2026-01-01')).toContain('01-01-2026');
  });

  it('omite la fecha si no viene en formato ISO', () => {
    expect(guestGuidance('CONFIRMADA', 'PENDING', '')).not.toContain(' el ');
  });

  it('devuelve vacío ante un estado desconocido', () => {
    expect(guestGuidance('OTRO', 'NONE', '2026-12-20')).toBe('');
  });
});
