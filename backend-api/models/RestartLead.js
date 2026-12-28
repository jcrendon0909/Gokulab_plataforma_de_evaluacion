const mongoose = require('mongoose');

const RestartLeadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  emailNormalized: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, unique: true },
  phone: { type: String, trim: true, default: null, maxlength: 25 },
  preferredChannel: { type: String, enum: ['email', 'whatsapp'], required: true },
  requestType: { type: String, enum: ['restart_follow_up'], default: 'restart_follow_up', immutable: true },
  consent: {
    noticeVersion: { type: String, required: true },
    noticeUrl: { type: String, required: true },
    purpose: { type: String, enum: ['respond_to_followup_request'], required: true },
    acceptedAt: { type: Date, required: true },
    source: { type: String, default: 'restart_followup_form' }
  },
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
  requestCount: { type: Number, default: 0, min: 0 },
  lastRequestedAt: { type: Date, required: true },
  lastInteractionAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: null }
}, { timestamps: true, minimize: true });

RestartLeadSchema.index({ status: 1, lastRequestedAt: -1 });
// TTL: MongoDB elimina el documento de forma asíncrona al vencer expiresAt.
RestartLeadSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('RestartLead', RestartLeadSchema);