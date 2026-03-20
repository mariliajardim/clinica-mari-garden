const axios = require('axios');

async function getAddressByCep(cep) {
  const cleanCep = String(cep || '').replace(/\D/g, '');

  if (cleanCep.length !== 8) {
    throw new Error('CEP inválido. Informe 8 dígitos.');
  }

  const { data } = await axios.get(`https://viacep.com.br/ws/${cleanCep}/json/`);

  if (data.erro) {
    throw new Error('CEP não encontrado.');
  }

  return {
    cep: cleanCep,
    street: data.logradouro || '',
    neighborhood: data.bairro || '',
    city: data.localidade || '',
    state: data.uf || '',
    fullAddress: `${data.logradouro || ''}, ${data.bairro || ''} - ${data.localidade || ''}/${data.uf || ''}`.replace(/^,\s*/, '').trim()
  };
}

module.exports = { getAddressByCep };
