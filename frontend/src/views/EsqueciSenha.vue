<template>
  <div class="login-page">
    <div class="shape shape-blue"></div>
    <div class="shape shape-yellow"></div>

    <div class="login-card">
      <img
        class="logo"
        src="../assets/logo.jpeg"
        alt="Logo Conecta Vôlei"
      />

      <h1>Conecta Vôlei</h1>
      <h2>Esqueceu sua senha?</h2>
      <p class="subtitle">
        Digite o e-mail cadastrado para receber o link de redefinição de senha.
      </p>

      <form @submit.prevent="enviarLink">
        <label for="email">E-mail</label>

        <input
          id="email"
          v-model="email"
          type="email"
          placeholder="seuemail@gmail.com"
          required
        />

        <p v-if="mensagem" :class="['msg', erro ? 'erro' : 'ok']">
          {{ mensagem }}
        </p>

        <button type="submit" :disabled="carregando">
          {{ carregando ? 'Enviando...' : 'Enviar link' }}
        </button>
      </form>

      <div class="voltar-area">
        <button
          type="button"
          class="btn-voltar"
          @click="router.push('/login')"
        >
          Voltar para o login
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';

const router = useRouter();

const email = ref('');
const mensagem = ref('');
const erro = ref(false);
const carregando = ref(false);

async function enviarLink() {
  mensagem.value = '';
  erro.value = false;
  carregando.value = true;

  try {
    await api.post('/auth/esqueci-senha', { email: email.value });

    mensagem.value =
      'Se o e-mail estiver cadastrado, você receberá o link em instantes.';
  } catch (e) {
    console.error('Erro ao enviar link:', e);

    erro.value = true;
    mensagem.value =
      e.response?.data?.mensagem ||
      'Não foi possível enviar o link.';
  } finally {
    carregando.value = false;
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;

  background: linear-gradient(
    160deg,
    #0f2a63 0%,
    #163b7c 55%,
    #1e4fa3 100%
  );

  overflow: hidden;
}

.shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.95;
}

.shape-blue {
  width: 420px;
  height: 420px;
  background-color: #0a1f4d;
  top: -140px;
  left: -140px;
}

.shape-yellow {
  width: 340px;
  height: 340px;
  background-color: #f5c518;
  bottom: -110px;
  right: -110px;
}

.login-card {
  position: relative;
  z-index: 1;

  background-color: #ffffff;

  padding: 40px 32px;
  border-radius: 16px;

  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);

  width: 100%;
  max-width: 360px;

  text-align: center;
}

.logo {
  width: 84px;
  height: 84px;

  margin-bottom: 8px;

  border-radius: 20px;
  border: 3px solid #f5c518;

  object-fit: cover;
}

h1 {
  margin: 0;
  color: #0f2a63;
  font-size: 24px;
}

h2 {
  margin: 8px 0 0;
  color: #0f2a63;
  font-size: 15px;
}

.subtitle {
  margin: 12px 0 20px;
  color: #666;
  font-size: 14px;
  line-height: 1.4;
}

form {
  display: flex;
  flex-direction: column;
  text-align: left;
}

label {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

input {
  padding: 10px 12px;

  border: 1px solid #ddd;
  border-radius: 8px;

  font-size: 14px;
}

input:focus {
  outline: none;
  border-color: #0f2a63;
}

.msg {
  font-size: 13px;
  margin: 12px 0 0;
}

.msg.ok {
  color: #1b7f3b;
}

.msg.erro {
  color: #c0392b;
}

button {
  margin-top: 24px;

  padding: 12px;

  border: none;
  border-radius: 8px;

  background-color: #0f2a63;
  color: #fff;

  font-size: 15px;
  font-weight: bold;

  cursor: pointer;

  transition: background-color 0.2s;
}

button:hover:not(:disabled) {
  background-color: #0a1f4d;
}

button:disabled {
  opacity: 0.7;
  cursor: default;
}

.voltar-area {
  margin-top: 20px;
  padding-top: 14px;

  border-top: 1px solid #eee;
}

.btn-voltar {
  margin-top: 0;

  padding: 0;

  background: transparent;
  color: #0f2a63;

  font-size: 13px;
  font-weight: 700;
}

.btn-voltar:hover {
  background: transparent;
  color: #f0b429;
}
</style>