const { createApp } = Vue;

createApp({
  data() {
    return {
      apiUrl: 'http://localhost:3000/api',
      token: localStorage.getItem('token') || '',
      user: JSON.parse(localStorage.getItem('user') || 'null'),
      message: '',
      messageType: 'success',
      editingId: '',
      registerForm: {
        name: '',
        email: '',
        password: '',
        role: 'patient'
      },
      loginForm: {
        email: '',
        password: ''
      },
      appointmentForm: {
        patientName: '',
        specialty: '',
        date: '',
        time: '',
        cep: '',
        address: {
          street: '',
          neighborhood: '',
          city: '',
          state: '',
          fullAddress: ''
        },
        weather: {
          summary: 'Previsão ainda não consultada.',
          willRain: false,
          temperature: null
        }
      },
      appointments: []
    };
  },
  computed: {
    fullAddress() {
      return this.appointmentForm.address.fullAddress || 'Digite um CEP e clique em “Buscar CEP”.';
    },
    weatherPreview() {
      const weather = this.appointmentForm.weather;
      const temp = weather.temperature !== null ? ` Temperatura aproximada: ${weather.temperature} °C.` : '';
      return `${weather.summary || 'Previsão ainda não consultada.'}${temp}`;
    },
    roleLabel() {
      return this.user?.role === 'secretary' ? 'Secretário' : 'Paciente';
    }
  },
  mounted() {
    if (this.token) {
      this.loadAppointments();
    }
  },
  methods: {
    authHeaders() {
      return { Authorization: `Bearer ${this.token}` };
    },
    setMessage(text, type = 'success') {
      this.message = text;
      this.messageType = type;
      setTimeout(() => {
        this.message = '';
      }, 4000);
    },
    async registerUser() {
      try {
        await axios.post(`${this.apiUrl}/auth/register`, this.registerForm);
        this.setMessage('Cadastro realizado com sucesso. Agora faça login.');
        this.registerForm = { name: '', email: '', password: '', role: 'patient' };
      } catch (error) {
        this.setMessage(error.response?.data?.message || 'Erro ao cadastrar usuário.', 'error');
      }
    },
    async loginUser() {
      try {
        const response = await axios.post(`${this.apiUrl}/auth/login`, this.loginForm);
        this.token = response.data.token;
        this.user = response.data.user;
        localStorage.setItem('token', this.token);
        localStorage.setItem('user', JSON.stringify(this.user));
        this.setMessage('Login realizado com sucesso.');
        this.loginForm = { email: '', password: '' };
        await this.loadAppointments();
      } catch (error) {
        this.setMessage(error.response?.data?.message || 'Erro ao fazer login.', 'error');
      }
    },
    logout() {
      this.token = '';
      this.user = null;
      this.appointments = [];
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.cancelEdit();
      this.setMessage('Sessão encerrada.');
    },
    async searchCep() {
      try {
        const cep = this.appointmentForm.cep;
        const response = await axios.get(`${this.apiUrl}/utils/cep/${cep}`, {
          headers: this.authHeaders()
        });
        this.appointmentForm.address = response.data;
        await this.updateWeatherPreview();
        this.setMessage('Endereço encontrado com sucesso.');
      } catch (error) {
        this.setMessage(error.response?.data?.message || 'Erro ao consultar CEP.', 'error');
      }
    },
    async updateWeatherPreview() {
      if (!this.appointmentForm.address.city || !this.appointmentForm.date) {
        return;
      }
      try {
        const response = await axios.get(`${this.apiUrl}/utils/weather`, {
          headers: this.authHeaders(),
          params: {
            city: this.appointmentForm.address.city,
            date: this.appointmentForm.date
          }
        });
        this.appointmentForm.weather = response.data;
      } catch (error) {
        this.setMessage(error.response?.data?.message || 'Erro ao consultar clima.', 'error');
      }
    },
    async saveAppointment() {
      try {
        const payload = {
          patientName: this.appointmentForm.patientName,
          specialty: this.appointmentForm.specialty,
          date: this.appointmentForm.date,
          time: this.appointmentForm.time,
          cep: this.appointmentForm.cep
        };

        if (this.editingId) {
          await axios.put(`${this.apiUrl}/appointments/${this.editingId}`, payload, {
            headers: this.authHeaders()
          });
          this.setMessage('Consulta atualizada com sucesso.');
        } else {
          await axios.post(`${this.apiUrl}/appointments`, payload, {
            headers: this.authHeaders()
          });
          this.setMessage('Consulta agendada com sucesso.');
        }

        this.cancelEdit();
        await this.loadAppointments();
      } catch (error) {
        this.setMessage(error.response?.data?.message || 'Erro ao salvar consulta.', 'error');
      }
    },
    async loadAppointments() {
      try {
        const response = await axios.get(`${this.apiUrl}/appointments`, {
          headers: this.authHeaders()
        });
        this.appointments = response.data;
      } catch (error) {
        this.setMessage(error.response?.data?.message || 'Erro ao carregar consultas.', 'error');
      }
    },
    editAppointment(appointment) {
      this.editingId = appointment._id;
      this.appointmentForm = {
        patientName: appointment.patientName,
        specialty: appointment.specialty,
        date: appointment.date,
        time: appointment.time,
        cep: appointment.cep,
        address: { ...appointment.address },
        weather: { ...appointment.weather }
      };
      this.setMessage('Modo de edição ativado.');
    },
    cancelEdit() {
      this.editingId = '';
      this.appointmentForm = {
        patientName: '',
        specialty: '',
        date: '',
        time: '',
        cep: '',
        address: {
          street: '',
          neighborhood: '',
          city: '',
          state: '',
          fullAddress: ''
        },
        weather: {
          summary: 'Previsão ainda não consultada.',
          willRain: false,
          temperature: null
        }
      };
    },
    async deleteAppointment(id) {
      try {
        await axios.delete(`${this.apiUrl}/appointments/${id}`, {
          headers: this.authHeaders()
        });
        this.setMessage('Consulta excluída com sucesso.');
        await this.loadAppointments();
      } catch (error) {
        this.setMessage(error.response?.data?.message || 'Erro ao excluir consulta.', 'error');
      }
    }
  }
}).mount('#app');
