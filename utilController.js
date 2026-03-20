const { getAddressByCep } = require('../services/addressService');
const { getWeatherForDate } = require('../services/weatherService');

async function findAddress(req, res) {
  const { cep } = req.params;
  const address = await getAddressByCep(cep);
  return res.json(address);
}

async function findWeather(req, res) {
  const { city, date } = req.query;
  const weather = await getWeatherForDate({ city, date });
  return res.json(weather);
}

module.exports = { findAddress, findWeather };
