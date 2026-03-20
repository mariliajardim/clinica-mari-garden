const Appointment = require('../models/Appointment');
const { getAddressByCep } = require('../services/addressService');
const { getWeatherForDate } = require('../services/weatherService');

async function createAppointment(req, res) {
  const { patientName, specialty, date, time, cep } = req.body;

  if (!patientName || !specialty || !date || !time || !cep) {
    return res.status(400).json({ message: 'Todos os campos do agendamento são obrigatórios.' });
  }

  const existingAppointment = await Appointment.findOne({ date, time });
  if (existingAppointment) {
    return res.status(409).json({ message: 'Este horário já está ocupado.' });
  }

  const address = await getAddressByCep(cep);
  const weather = await getWeatherForDate({ city: address.city, date });

  const appointment = await Appointment.create({
    patientName,
    specialty,
    date,
    time,
    cep: address.cep,
    address,
    weather,
    createdBy: req.user.id
  });

  return res.status(201).json({ message: 'Consulta agendada com sucesso.', appointment });
}

async function listAppointments(req, res) {
  const query = req.user.role === 'secretary' ? {} : { createdBy: req.user.id };

  const appointments = await Appointment.find(query)
    .populate('createdBy', 'name email role')
    .sort({ date: 1, time: 1 });

  return res.json(appointments);
}

async function updateAppointment(req, res) {
  const { id } = req.params;
  const { patientName, specialty, date, time, cep } = req.body;

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return res.status(404).json({ message: 'Agendamento não encontrado.' });
  }

  if (String(appointment.createdBy) !== req.user.id && req.user.role !== 'secretary') {
    return res.status(403).json({ message: 'Você não pode editar este agendamento.' });
  }

  const conflicting = await Appointment.findOne({ date, time, _id: { $ne: id } });
  if (conflicting) {
    return res.status(409).json({ message: 'Já existe outro agendamento neste horário.' });
  }

  const address = await getAddressByCep(cep);
  const weather = await getWeatherForDate({ city: address.city, date });

  appointment.patientName = patientName;
  appointment.specialty = specialty;
  appointment.date = date;
  appointment.time = time;
  appointment.cep = address.cep;
  appointment.address = address;
  appointment.weather = weather;

  await appointment.save();

  return res.json({ message: 'Agendamento atualizado com sucesso.', appointment });
}

async function deleteAppointment(req, res) {
  const { id } = req.params;
  const appointment = await Appointment.findById(id);

  if (!appointment) {
    return res.status(404).json({ message: 'Agendamento não encontrado.' });
  }

  if (String(appointment.createdBy) !== req.user.id && req.user.role !== 'secretary') {
    return res.status(403).json({ message: 'Você não pode excluir este agendamento.' });
  }

  await appointment.deleteOne();
  return res.json({ message: 'Agendamento excluído com sucesso.' });
}

module.exports = {
  createAppointment,
  listAppointments,
  updateAppointment,
  deleteAppointment
};
