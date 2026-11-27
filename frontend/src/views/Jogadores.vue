<template>
  <div class="app-shell">
    <Sidebar />

    <main class="pagina">
    <header class="topo">
      <div>
        <p class="marca">CONECTA VÔLEI</p>
        <h1>Jogadores</h1>
        <p class="sub">Cadastre atletas e organize os jogadores dos seus times.</p>
      </div>
      <div class="topo-acoes">
        <button class="btn btn-cinza" :disabled="carregando" @click="carregar">
          {{ carregando ? 'Atualizando...' : 'Atualizar lista' }}
        </button>
        <button class="btn btn-amarelo" @click="abrirModal()">+ Novo jogador</button>
      </div>
    </header>

    <div class="cartao">
      <div class="cartao-topo">
        <h2>Lista de jogadores</h2>
        <span class="contador">{{ jogadores.length }} {{ jogadores.length === 1 ? 'jogador' : 'jogadores' }}</span>
      </div>

      <p v-if="erro" class="erro">{{ erro }}</p>

      <table v-if="jogadores.length">
        <thead>
          <tr>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Posição</th>
            <th>Número</th>
            <th>Time</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="j in jogadores" :key="j.id">
            <td>{{ j.nome }}</td>
            <td>{{ j.email || '—' }}</td>
            <td>{{ j.posicao || '—' }}</td>
            <td>{{ j.numero_camisa ?? '—' }}</td>
            <td>
              <select :value="j.time ?? ''" @change="trocarTime(j, $event.target.value)">
                <option value="">Sem time</option>
                <option v-for="t in times" :key="t.id" :value="t.nome">{{ t.nome }}</option>
              </select>
            </td>
            <td>
              <span class="status" :class="j.status === 'Ativo' ? 'status-ativo' : 'status-inativo'">
                {{ j.status }}
              </span>
            </td>
            <td class="acoes">
              <button class="btn-mini btn-editar" @click="abrirModal(j)">Editar</button>
              <button class="btn-mini btn-excluir" @click="excluir(j)">Excluir</button>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-else-if="!carregando" class="vazio">
        Nenhum jogador cadastrado. Clique em "+ Novo jogador" para começar.
      </p>
    </div>

    <!-- Modal de cadastro / edição -->
    <div v-if="modal" class="fundo" @click.self="fecharModal">
      <div class="modal">
        <h3>{{ form.id ? 'Editar jogador' : 'Novo jogador' }}</h3>

        <label>Nome
          <input v-model.trim="form.nome" type="text" placeholder="Nome do atleta" />
        </label>
        <label>E-mail
          <input v-model.trim="form.email" type="email" placeholder="atleta@email.com" />
        </label>

        <div class="linha">
          <label>Posição
            <select v-model="form.posicao">
              <option value="">Selecione</option>
              <option v-for="p in posicoes" :key="p" :value="p">{{ p }}</option>
            </select>
          </label>
          <label>Número
            <input v-model.number="form.numero_camisa" type="number" min="0" max="99" />
          </label>
        </div>

        <label>Time
          <select v-model="form.time">
            <option value="">Sem time</option>
            <option v-for="t in times" :key="t.id" :value="t.nome">{{ t.nome }}</option>
          </select>
        </label>

        <label>Status
          <select v-model="form.status">
            <option value="Ativo">Ativo</option>
            <option value="Inativo">Inativo</option>
          </select>
        </label>

        <p v-if="erroForm" class="erro">{{ erroForm }}</p>

        <div class="modal-acoes">
          <button class="btn btn-cinza" @click="fecharModal">Cancelar</button>
          <button class="btn btn-amarelo" :disabled="salvando" @click="salvar">
            {{ salvando ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>
      </div>
    </div>
    </main>
  </div>
</template>

<script>
import api from '../services/api'
import Sidebar from '../components/Sidebar.vue'

const formVazio = () => ({
  id: null,
  nome: '',
  email: '',
  posicao: '',
  numero_camisa: null,
  time: '',
  status: 'Ativo',
})

export default {
  name: 'Jogadores',
  components: { Sidebar },
  data() {
    return {
      jogadores: [],
      times: [],
      carregando: false,
      salvando: false,
      erro: '',
      erroForm: '',
      modal: false,
      form: formVazio(),
      posicoes: ['Levantador', 'Ponteiro', 'Oposto', 'Central', 'Líbero'],
    }
  },
  mounted() {
    this.carregar()
  },
  methods: {
    async carregar() {
      this.carregando = true
      this.erro = ''
      try {
        const [j, t] = await Promise.all([api.get('/jogadores'), api.get('/times')])
        this.jogadores = j.data
        this.times = t.data
      } catch (e) {
        this.erro = 'Não foi possível carregar os jogadores. Verifique se a API está rodando.'
      } finally {
        this.carregando = false
      }
    },
    abrirModal(jogador) {
      this.erroForm = ''
      this.form = jogador
        ? { ...formVazio(), ...jogador, time: jogador.time ?? '' }
        : formVazio()
      this.modal = true
    },
    fecharModal() {
      this.modal = false
    },
    payload() {
      return {
        nome: this.form.nome,
        email: this.form.email || null,
        posicao: this.form.posicao || null,
        numero_camisa: this.form.numero_camisa === '' ? null : this.form.numero_camisa,
        time: this.form.time || null,
        status: this.form.status,
      }
    },
    async salvar() {
      if (!this.form.nome) {
        this.erroForm = 'Informe o nome do jogador.'
        return
      }
      this.salvando = true
      this.erroForm = ''
      try {
        if (this.form.id) {
          await api.put(`/jogadores/${this.form.id}`, this.payload())
        } else {
          await api.post('/jogadores', this.payload())
        }
        this.modal = false
        await this.carregar()
      } catch (e) {
        this.erroForm =
          e.response?.status === 409
            ? 'Já existe um jogador com esse e-mail.'
            : 'Não foi possível salvar. Tente novamente.'
      } finally {
        this.salvando = false
      }
    },
    async trocarTime(jogador, nomeTime) {
      const anterior = jogador.time
      jogador.time = nomeTime === '' ? null : nomeTime
      try {
        await api.put(`/jogadores/${jogador.id}`, { ...jogador })
      } catch (e) {
        jogador.time = anterior
        this.erro = 'Não foi possível trocar o time do jogador.'
      }
    },
    async excluir(jogador) {
      if (!confirm(`Excluir o jogador ${jogador.nome}?`)) return
      try {
        await api.delete(`/jogadores/${jogador.id}`)
        this.jogadores = this.jogadores.filter((j) => j.id !== jogador.id)
      } catch (e) {
        this.erro = 'Não foi possível excluir o jogador.'
      }
    },
  },
}
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  background: var(--bg, #ffffff);
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.pagina {
  /* Usa as variáveis do tema do site (claro/escuro); o valor depois da vírgula é o padrão */
  --fundo: var(--bg, #ffffff);
  --cartao: var(--surface, #fffefa);
  --texto: var(--text, #141a3c);
  --suave: var(--muted, #6b7287);
  --linha: var(--border, #e6e2d8);
  --azul: #3f61c9;
  --amarelo: #f0b429;
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 40px 38px;
  background: var(--fundo);
  color: var(--texto);
  font-family: 'Segoe UI', Arial, sans-serif;
  box-sizing: border-box;
}

.topo {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 40px;
}
.marca {
  margin: 0 0 6px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--azul);
}
h1 {
  margin: 0;
  font-size: 36px;
  font-weight: 700;
}
.sub {
  margin: 6px 0 0;
  color: var(--suave);
  font-size: 18px;
}
.topo-acoes {
  display: flex;
  gap: 12px;
}

.btn {
  border: 0;
  border-radius: 10px;
  padding: 14px 22px;
  font-size: 15px;
  font-weight: 700;
  color: var(--texto);
  cursor: pointer;
}
.btn:disabled {
  opacity: 0.6;
  cursor: wait;
}
.btn-cinza {
  background: rgba(128, 128, 128, 0.18);
}
.btn-amarelo {
  background: var(--amarelo);
  color: #141a3c;
}

.cartao {
  background: var(--cartao);
  border-radius: 22px;
  padding: 30px 30px 20px;
  border: 1px solid var(--linha);
  box-shadow: 0 8px 28px rgba(20, 26, 60, 0.08);
}
.cartao-topo {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
}
h2 {
  margin: 0;
  font-size: 24px;
}
.contador {
  color: var(--suave);
  font-size: 16px;
}

table {
  width: 100%;
  border-collapse: collapse;
}
th {
  text-align: left;
  padding: 14px;
  font-size: 15px;
  color: var(--suave);
  border-bottom: 1px solid var(--linha);
}
td {
  padding: 18px 14px;
  font-size: 16px;
  border-bottom: 1px solid var(--linha);
  vertical-align: middle;
}

select,
input[type='text'],
input[type='email'],
input[type='number'] {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid var(--linha);
  border-radius: 10px;
  background: var(--cartao);
  font-size: 15px;
  color: var(--texto);
}
td select {
  min-width: 250px;
}

.status {
  display: inline-block;
  padding: 5px 13px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
}
.status-ativo {
  background: rgba(34, 160, 80, 0.16);
  color: #1f9d4c;
}
.status-inativo {
  background: rgba(128, 128, 128, 0.2);
  color: var(--suave);
}

.acoes {
  white-space: nowrap;
}
.btn-mini {
  border: 0;
  border-radius: 8px;
  padding: 10px 14px;
  margin-right: 8px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}
.btn-editar {
  background: rgba(63, 97, 201, 0.14);
  color: #4a6fd8;
}
.btn-excluir {
  background: rgba(217, 48, 37, 0.14);
  color: #e0483e;
}

.vazio {
  padding: 30px 0;
  text-align: center;
  color: var(--suave);
}
.erro {
  margin: 0 0 14px;
  color: #b3261e;
  font-size: 14px;
}

/* Modal */
.fundo {
  position: fixed;
  inset: 0;
  background: rgba(20, 26, 60, 0.45);
  display: grid;
  place-items: center;
  padding: 16px;
  z-index: 50;
}
.modal {
  width: 100%;
  max-width: 460px;
  background: var(--cartao);
  border-radius: 18px;
  padding: 28px;
  display: grid;
  gap: 14px;
}
.modal h3 {
  margin: 0 0 4px;
  font-size: 22px;
}
.modal label {
  display: grid;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--suave);
}
.linha {
  display: grid;
  grid-template-columns: 1fr 120px;
  gap: 12px;
}
.check {
  display: flex !important;
  align-items: center;
  gap: 8px;
}
.modal-acoes {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;
}

@media (max-width: 900px) {
  table {
    display: block;
    overflow-x: auto;
  }
}
</style>