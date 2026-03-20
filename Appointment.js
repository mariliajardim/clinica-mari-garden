const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patientName: { type: String, required: true, trim: true },
    specialty: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    cep: { type: String, required: true },
    address: {
      street: { type: String, default: '' },
      neighborhood: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      fullAddress: { type: String, default: '' }
    },
    weather: {
      summary: { type: String, default: 'Previsão não consultada.' },
      willRain: { type: Boolean, default: false },
      temperature: { type: Number, default: null }
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

appointmentSchema.index({ date: 1, time: 1 }, { unique: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
