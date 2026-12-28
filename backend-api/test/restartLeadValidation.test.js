const test = require('node:test');
const assert = require('node:assert/strict');
const { validateRestartLead } = require('../utils/restartLeadValidation');
const { addCalendarMonths } = require('../utils/restartLeadRetention');

const valid = { name: 'Ana Pérez', email: ' ANA@EXAMPLE.COM ', phone: '', preferredChannel: 'email', consentAccepted: true };

test('normaliza nombre y correo y no acepta más campos de contacto', () => {
  const result = validateRestartLead(valid);
  assert.equal(result.error, undefined);
  assert.equal(result.value.name, 'Ana Pérez');
  assert.equal(result.value.emailNormalized, 'ana@example.com');
  assert.equal(result.value.phone, null);
});

test('rechaza campos adicionales, incluyendo resultados académicos', () => {
  assert.match(validateRestartLead({ ...valid, results: { score: 99 } }).error, /campos no permitidos/);
});

test('rechaza correo inválido y consentimiento ausente', () => {
  assert.match(validateRestartLead({ ...valid, email: 'no-es-correo' }).error, /Correo/);
  assert.match(validateRestartLead({ ...valid, consentAccepted: false }).error, /aceptar/);
});

test('exige teléfono si el canal preferido es WhatsApp', () => {
  assert.match(validateRestartLead({ ...valid, preferredChannel: 'whatsapp' }).error, /teléfono/);
  assert.equal(validateRestartLead({ ...valid, preferredChannel: 'whatsapp', phone: '+52 55 1234 5678' }).error, undefined);
});

test('calcula 12 meses calendario y ajusta fin de mes', () => {
  assert.equal(addCalendarMonths(new Date('2024-02-29T12:00:00.000Z'), 12).toISOString(), '2025-02-28T12:00:00.000Z');
  assert.equal(addCalendarMonths(new Date('2026-01-31T00:00:00.000Z'), 1).toISOString(), '2026-02-28T00:00:00.000Z');
});

test('rechaza fechas inválidas para el cálculo de expiración', () => {
  assert.throws(() => addCalendarMonths(new Date('invalid'), 12), /inválido/);
});
