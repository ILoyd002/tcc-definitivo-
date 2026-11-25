<template>
  <div class="app-shell">
    <Sidebar />

    <main class="content">
      <h1>Perfil</h1>
      <p class="subtitulo">Seus dados de acesso</p>

      <p v-if="carregando" class="msg">Carregando dados...</p>
      <p v-else-if="erroCarregar" class="msg erro">{{ erroCarregar }}</p>

      <form v-else class="card" @submit.prevent="salvar">
        <div class="linha">
          <div class="field">
            <label for="nome">Nome</label>
            <input id="nome" v-model="form.nome" type="text" required />
          </div>

          <div class="field">
            <label for="email">E-mail</label>
            <input id="email" v-model="form.email" type="email" required />
          </div>

          <button type="submit" class="btn-primary" :disabled="salvando">
            {{ salvando ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>

        <p v-if="mensagem" class="mensagem-sucesso">{{ mensagem }}</p>
        <p v-if="erroDados" class="mensagem-erro">{{ erroDados }}</p>
      </form>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api';
import Sidebar from '../components/Sidebar.vue';

const carregando = ref(true);
const salvando = ref(false);

const erroCarregar = ref('');
const erroDados = ref('');
const mensagem = ref('');

const form = ref({
  nome: '',
  email: '',
});

async function carregarPerfil() {
  carregando.value = true;
  erroCarregar.value = '';
  try {
    const resposta = await api.get('/usuarios/perfil');
    form.value.nome = resposta.data.nome;
    form.value.email = resposta.data.email;
  } catch (e) {
    console.error('Erro ao carregar perfil:', e);
    erroCarregar.value = 'Não foi possível carregar seus dados.';
  } finally {
    carregando.value = false;
  }
}

async function salvar() {
  salvando.value = true;
  mensagem.value = '';
  erroDados.value = '';
  try {
    await api.put('/usuarios/perfil', form.value);
    mensagem.value = 'Dados atualizados com sucesso.';
  } catch (e) {
    console.error('Erro ao salvar perfil:', e);
    erroDados.value =
      e.response?.data?.mensagem ||
      'Não foi possível salvar as alterações.';
  } finally {
    salvando.value = false;
  }
}

onMounted(carregarPerfil);
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  background: var(--bg);
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.content {
  flex: 1;
  min-width: 0;
  padding: 32px;
  box-sizing: border-box;
}

h1 {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  color: var(--text);
}

.subtitulo {
  margin: 4px 0 24px;
  font-size: 14px;
  color: var(--muted);
}

.msg {
  padding: 20px;
  border-radius: 14px;
  background: var(--surface);
  color: var(--muted);
  text-align: center;
}

.msg.erro {
  color: #c0392b;
}

.card {
  max-width: 900px;
  padding: 20px 24px;
  border-radius: 16px;
  background: var(--surface);
  box-shadow: 0 4px 16px rgba(20, 30, 60, 0.06);
}

.linha {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
}

.field {
  flex: 1 1 200px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label {
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}

.field input {
  padding: 11px 14px;
  border: 1.5px solid var(--border);
  border-radius: 8px;
  font-size: 14.5px;
  background: var(--surface);
  color: var(--text);
  outline: none;
  transition: border-color 0.15s;
}

.field input:focus {
  border-color: #0b1f4d;
}

.btn-primary {
  flex-shrink: 0;
  padding: 12px 24px;
  border: none;
  border-radius: 10px;
  background: #0b1f4d;
  color: #fff;
  font-size: 14.5px;
  font-weight: 700;
  cursor: pointer;
}

.btn-primary:hover:not(:disabled) {
  background: #122f6b;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: default;
}

.mensagem-sucesso,
.mensagem-erro {
  margin: 14px 0 0;
  font-size: 13.5px;
  font-weight: 600;
}

.mensagem-sucesso {
  color: #1f9d55;
}

.mensagem-erro {
  color: #c0392b;
}

@media (max-width: 900px) {
  .app-shell {
    flex-direction: column;
  }
}

@media (max-width: 700px) {
  .content {
    padding: 20px 16px;
  }

  .linha {
    flex-direction: column;
    align-items: stretch;
  }

  .btn-primary {
    width: 100%;
  }
}
</style>