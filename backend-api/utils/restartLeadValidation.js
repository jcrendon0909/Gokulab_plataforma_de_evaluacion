const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
const ALLOWED_KEYS = new Set(['name', 'email', 'phone', 'preferredChannel', 'consentAccepted']);

function validateRestartLead(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'Solicitud inválida' };
  if (Object.keys(body).some((key) => !ALLOWED_KEYS.has(key))) return { error: 'La solicitud contiene campos no permitidos' };
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const preferredChannel = body.preferredChannel;
  if (!name || name.length > 120) return { error: 'Nombre inválido' };
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) return { error: 'Correo electrónico inválido' };
  if (phone.length > 25 || (phone && !/^[+0-9() .-]{7,25}$/.test(phone))) return { error: 'Teléfono inválido' };
  if (!['email', 'whatsapp'].includes(preferredChannel)) return { error: 'Canal de contacto inválido' };
  if (preferredChannel === 'whatsapp' && !phone) return { error: 'Se requiere teléfono para contacto por WhatsApp' };
  if (body.consentAccepted !== true) return { error: 'Se requiere aceptar el aviso de privacidad' };
  return { value: { name, emailNormalized: email, phone: phone || null, preferredChannel } };
}

module.exports = { validateRestartLead };