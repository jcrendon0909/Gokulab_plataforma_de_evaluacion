const RestartLead = require('../models/RestartLead');
const { validateRestartLead } = require('../utils/restartLeadValidation');

function addCalendarMonths(date, months) {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

function isFollowupEnabled() {
  let noticeUrl;
  try { noticeUrl = new URL(process.env.RESTART_PRIVACY_NOTICE_URL || ''); } catch (error) { noticeUrl = null; }
  return process.env.RESTART_LEADS_ENABLED === 'true' && Boolean(process.env.RESTART_PRIVACY_NOTICE_VERSION) && Boolean(noticeUrl) && noticeUrl.protocol === 'https:';
}

exports.solicitarSeguimiento = async (req, res) => {
  if (!isFollowupEnabled()) {
    return res.status(503).json({ error: 'El seguimiento ReStart aún no está habilitado.' });
  }

  const validation = validateRestartLead(req.body);
  if (validation.error) return res.status(400).json({ error: validation.error });
  const now = new Date();
  const { name, emailNormalized, phone, preferredChannel } = validation.value;
  const consent = {
    noticeVersion: process.env.RESTART_PRIVACY_NOTICE_VERSION,
    noticeUrl: process.env.RESTART_PRIVACY_NOTICE_URL,
    purpose: 'respond_to_followup_request',
    acceptedAt: now,
    source: 'restart_followup_form'
  };

  try {
    await RestartLead.findOneAndUpdate(
      { emailNormalized },
      {
        $set: { name, phone, preferredChannel, consent, status: 'new', lastRequestedAt: now, lastInteractionAt: now, expiresAt: addCalendarMonths(now, 12) },
        $setOnInsert: { emailNormalized, requestType: 'restart_follow_up', createdAt: now },
        $inc: { requestCount: 1 }
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return res.status(202).json({ success: true, message: 'Solicitud recibida.' });
  } catch (error) {
    // No registrar datos de contacto ni el cuerpo de la solicitud.
    console.error('Error procesando solicitud de seguimiento ReStart.');
    return res.status(500).json({ error: 'No fue posible registrar la solicitud.' });
  }
};

exports.listarSolicitudes = async (req, res) => {
  if (!isFollowupEnabled()) return res.status(503).json({ error: 'El seguimiento ReStart aún no está habilitado.' });
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const [data, total] = await Promise.all([
      RestartLead.find({}).select('-__v').sort({ lastRequestedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      RestartLead.countDocuments({})
    ]);
    return res.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Error consultando solicitudes de seguimiento ReStart.');
    return res.status(500).json({ error: 'No fue posible consultar las solicitudes.' });
  }
};

exports.actualizarEstado = async (req, res) => {
  if (!isFollowupEnabled()) return res.status(503).json({ error: 'El seguimiento ReStart aún no está habilitado.' });
  const allowed = ['new', 'contacted', 'closed'];
  if (!allowed.includes(req.body?.status)) return res.status(400).json({ error: 'Estado inválido' });
  try {
    const update = { status: req.body.status };
    // Solo marcar "contactado" después de un contacto real reinicia el plazo.
    if (req.body.status === 'contacted') {
      const now = new Date();
      update.lastInteractionAt = now;
      update.expiresAt = addCalendarMonths(now, 12);
    }
    const lead = await RestartLead.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true }).select('-__v').lean();
    if (!lead) return res.status(404).json({ error: 'Solicitud no encontrada' });
    return res.json({ success: true, data: lead });
  } catch (error) {
    console.error('Error actualizando estado de solicitud ReStart.');
    return res.status(500).json({ error: 'No fue posible actualizar la solicitud.' });
  }
};
