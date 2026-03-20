const axios = require('axios');

async function getWeatherForDate({ city, date }) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return {
      summary: 'Chave da API de clima não configurada.',
      willRain: false,
      temperature: null
    };
  }

  if (!city || !date) {
    return {
      summary: 'Cidade ou data ausente para consulta do clima.',
      willRain: false,
      temperature: null
    };
  }

  try {
    const geoResponse = await axios.get('https://api.openweathermap.org/geo/1.0/direct', {
      params: {
        q: `${city},BR`,
        limit: 1,
        appid: apiKey
      }
    });

    if (!geoResponse.data || !geoResponse.data.length) {
      return {
        summary: 'Não foi possível localizar a cidade para previsão do tempo.',
        willRain: false,
        temperature: null
      };
    }

    const { lat, lon } = geoResponse.data[0];

    const forecastResponse = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
      params: {
        lat,
        lon,
        units: 'metric',
        lang: 'pt_br',
        appid: apiKey
      }
    });

    const targetDate = new Date(`${date}T12:00:00`);

    const sameDayItems = (forecastResponse.data.list || []).filter((item) => {
      const itemDate = new Date(item.dt_txt);
      return (
        itemDate.getFullYear() === targetDate.getFullYear() &&
        itemDate.getMonth() === targetDate.getMonth() &&
        itemDate.getDate() === targetDate.getDate()
      );
    });

    if (!sameDayItems.length) {
      return {
        summary: 'Não há previsão disponível para esta data. Teste com uma data próxima.',
        willRain: false,
        temperature: null
      };
    }

    const rainDetected = sameDayItems.some((item) => {
      const main = String(item.weather?.[0]?.main || '').toLowerCase();
      const description = String(item.weather?.[0]?.description || '').toLowerCase();
      return main.includes('rain') || description.includes('chuva');
    });

    const chosen = sameDayItems[0];
    const description = chosen.weather?.[0]?.description || 'previsão indisponível';
    const temperature = Number.isFinite(chosen.main?.temp) ? chosen.main.temp : null;

    return {
      summary: rainDetected
        ? `Há previsão de chuva (${description}).`
        : `Sem previsão de chuva (${description}).`,
      willRain: rainDetected,
      temperature
    };
  } catch (error) {
    return {
      summary: `Falha ao consultar clima: ${error.message}`,
      willRain: false,
      temperature: null
    };
  }
}

module.exports = { getWeatherForDate };
