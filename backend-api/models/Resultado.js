const mongoose = require('mongoose');

const ResultadoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  edad: {
    type: Number,
    min: 9,
    max: 99
  },
  tutorNombre: {
    type: String,
    trim: true,
    default: null
  },
  tutorEmail: {
    type: String,
    trim: true,
    lowercase: true,
    default: null
  },
  tutorAutoriza: {
    type: Boolean,
    default: false
  },
  tutorConsentimientoFecha: {
    type: Date,
    default: null
  },
  ocupacion: {
    type: String,
    default: null
  },
  giroEspecifico: {
    type: String,
    default: null,
    trim: true
  },
  funcionPrincipal: { type: String, default: null, trim: true },
  actividadesHabituales: { type: String, default: null, trim: true },
  interesExplorar: { type: String, default: null, trim: true },
  restartContext: { type: mongoose.Schema.Types.Mixed, default: null },
  metadata: { type: mongoose.Schema.Types.Mixed, default: null },
  tipoTest: {
    type: String,
    enum: ['inteligencias', 'emprendedor', 'liderazgo', 'restart'],
    default: 'inteligencias'
  },
  resultados: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  inteligenciaDominante: {
    type: String,
    default: null
  },
  analisis: {
    type: String,
    default: null
  },
  fecha: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

ResultadoSchema.index({ nombre: 1 });
ResultadoSchema.index({ fecha: -1 });
ResultadoSchema.index({ tipoTest: 1 });
ResultadoSchema.index({ ocupacion: 1 });

module.exports = mongoose.model('Resultado', ResultadoSchema);