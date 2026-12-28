// Migración operativa de retención ReStart.
// Por seguridad, solo consulta y reporta por defecto. Para aplicar: node scripts/migrateRestartLeadRetention.js --apply
require('dotenv').config();
const mongoose = require('mongoose');
const RestartLead = require('../models/RestartLead');
const { addCalendarMonths } = require('../utils/restartLeadRetention');

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('Falta MONGODB_URI');
  const apply = process.argv.includes('--apply');
  await mongoose.connect(process.env.MONGODB_URI, { family: 4, serverSelectionTimeoutMS: 10000 });
  try {
    const cursor = RestartLead.find({
      $or: [{ expiresAt: null }, { expiresAt: { $exists: false } }]
    }).select('_id lastRequestedAt createdAt').lean().cursor();

    let pending = [];
    let count = 0;
    for await (const lead of cursor) {
      // Para registros históricos se usa la última solicitud conocida.
      // No se infiere contacto humano a partir de updatedAt o del estado.
      const anchor = lead.lastRequestedAt || lead.createdAt;
      if (!anchor) {
        console.warn('Registro sin fecha base; requiere revisión manual:', String(lead._id));
        continue;
      }
      const expiresAt = addCalendarMonths(anchor, 12);
      pending.push({
        updateOne: {
          filter: { _id: lead._id, $or: [{ expiresAt: null }, { expiresAt: { $exists: false } }] },
          update: { $set: { lastInteractionAt: anchor, expiresAt } }
        }
      });
      if (pending.length >= 500) {
        if (apply) await RestartLead.bulkWrite(pending, { ordered: false });
        count += pending.length;
        pending = [];
      }
    }
    if (pending.length) {
      if (apply) await RestartLead.bulkWrite(pending, { ordered: false });
      count += pending.length;
    }

    if (apply) {
      await RestartLead.collection.createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0, name: 'restart_leads_expiry_ttl' }
      );
    }
    console.log(JSON.stringify({
      mode: apply ? 'APPLY' : 'DRY_RUN',
      recordsPrepared: count,
      ttlIndexCreated: apply,
      note: 'MongoDB TTL cleanup is asynchronous; records without a usable anchor need manual review.'
    }, null, 2));
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error('Falló la migración de retención ReStart:', error.message);
  process.exitCode = 1;
});
