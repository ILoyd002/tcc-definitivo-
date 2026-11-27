<script setup>
import { h, ref, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useIdleSidebar } from '../composables/useIdleSidebar'
import { useTheme } from '../composables/useTheme'

const router = useRouter()

// Tempo (em milissegundos) que o menu espera antes de recolher.
// Espera após tirar o cursor da barra: 0 = na hora | 150 = quase na hora | 1000 = 1 segundo
const { visible, onEnter, onLeave } = useIdleSidebar(150)

// Modo escuro (sol <-> lua)
const { theme, toggleTheme } = useTheme()

const TOKEN_KEY = 'voleitcc_token'

// Menu "Configurações" (Perfil e Sair ficam dentro dele)
const settingsOpen = ref(false)

function toggleSettings() {
  settingsOpen.value = !settingsOpen.value
}

// Quando a sidebar recolhe, fecha o menu de configurações
watch(visible, (v) => {
  if (!v) settingsOpen.value = false
})

// Confirmação antes de sair
const confirmarSaida = ref(false)
const btnCancelar = ref(null)

function pedirSaida() {
  settingsOpen.value = false
  confirmarSaida.value = true
  nextTick(() => btnCancelar.value?.focus())
}

function cancelarSaida() {
  confirmarSaida.value = false
}

function sair() {
  confirmarSaida.value = false
  localStorage.removeItem(TOKEN_KEY)
  router.push('/')
}

// Ícones inline simples (sem libs externas), mesmo padrão usado no Inicio.vue.
// Se os seus ícones reais tiverem paths diferentes destes, é só substituir
// o "d" de cada <path> — a estrutura do componente continua igual.

function svgIcon(paths, size = 22) {
  return {
    props: {},
    render() {
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: String(size),
          height: String(size),
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        },
        paths.map(d => h('path', { d }))
      )
    }
  }
}

const IconHome = svgIcon(['M3 9l9-7 9 7', 'M9 22V12h6v10', 'M21 9v11a1 1 0 0 1-1 1h-4', 'M4 9v11a1 1 0 0 0 1 1h4'])
const IconTimes = svgIcon(['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'])
const IconJogadores = svgIcon(['M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', 'M20 21a8 8 0 0 0-16 0'])
const IconTrophy = svgIcon(['M8 21h8', 'M12 17v4', 'M7 4h10v5a5 5 0 0 1-10 0V4z', 'M17 5h3a2 2 0 0 1-2 4', 'M7 5H4a2 2 0 0 0 2 4'])
const IconCalendar = svgIcon(['M8 2v4', 'M16 2v4', 'M3 10h18', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'])
const IconChecklist = svgIcon(['M9 11l3 3L22 4', 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'])
const IconUser = svgIcon(['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'])
const IconLogout = svgIcon(['M14 3h6a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-6', 'M14 12H3', 'M7 8l-4 4 4 4', 'M10 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', 'M10 9v7', 'M10 11l-3 3', 'M10 11l3 3', 'M10 16l-2 4', 'M10 16l3 4'])
const IconSettings = svgIcon([
  'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'
])
const IconChevron = svgIcon(['M6 15l6-6 6 6'], 18)
const IconSun = svgIcon([
  'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  'M12 1v2', 'M12 21v2', 'M4.22 4.22l1.42 1.42', 'M18.36 18.36l1.42 1.42',
  'M1 12h2', 'M21 12h2', 'M4.22 19.78l1.42-1.42', 'M18.36 5.64l1.42-1.42'
], 18)
const IconMoon = svgIcon(['M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z'], 18)
</script>

<template>
  <aside
    class="sidebar"
    :class="{ 'sidebar-hidden': !visible }"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @focusin="onEnter"
    @focusout="onLeave"
  >
    <div class="sidebar-inner">
      <div class="logo">
        <div class="logo-badge">
          <img src="../assets/logo.jpeg" alt="Logo VoleiTCC" />
        </div>
        <span class="logo-title">Conecta Volei</span>
      </div>

      <nav class="nav">
        <router-link to="/inicio" class="nav-item" active-class="nav-item-active">
          <component :is="IconHome" />
          <span>Início</span>
        </router-link>

        <router-link to="/times" class="nav-item" active-class="nav-item-active">
          <component :is="IconTimes" />
          <span>Times</span>
        </router-link>

        <router-link to="/jogadores" class="nav-item" active-class="nav-item-active">
          <component :is="IconJogadores" />
          <span>Jogadores</span>
        </router-link>

        <router-link to="/campeonatos" class="nav-item" active-class="nav-item-active">
          <component :is="IconTrophy" />
          <span>Campeonatos</span>
        </router-link>

        <router-link to="/agendas" class="nav-item" active-class="nav-item-active">
          <component :is="IconCalendar" />
          <span>Agendas</span>
        </router-link>

        <router-link to="/checklist" class="nav-item" active-class="nav-item-active">
          <component :is="IconChecklist" />
          <span>Checklist</span>
        </router-link>
      </nav>

      <!-- Rodapé: botão Configurações com Perfil e Sair -->
      <div class="settings">
        <!-- Botão discreto de tema: lua no modo claro, sol no modo escuro -->
        <button
          type="button"
          class="theme-btn"
          :title="theme === 'dark' ? 'Modo claro' : 'Modo escuro'"
          :aria-label="theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'"
          @click="toggleTheme"
        >
          <span class="theme-icon" :class="{ active: theme === 'dark' }">
            <component :is="IconSun" />
          </span>
          <span class="theme-icon" :class="{ active: theme === 'light' }">
            <component :is="IconMoon" />
          </span>
        </button>

        <div class="settings-menu" :class="{ open: settingsOpen }">
          <router-link to="/perfil" class="nav-item sub-item" active-class="nav-item-active">
            <component :is="IconUser" />
            <span>Perfil</span>
          </router-link>

          <button type="button" class="nav-item sub-item" @click="pedirSaida">
            <component :is="IconLogout" />
            <span>Sair</span>
          </button>
        </div>

        <button
          type="button"
          class="nav-item settings-btn"
          :class="{ 'settings-btn-open': settingsOpen }"
          :aria-expanded="settingsOpen"
          @click="toggleSettings"
        >
          <component :is="IconSettings" />
          <span class="settings-label">Configurações</span>
          <component :is="IconChevron" class="chevron" :class="{ rotated: settingsOpen }" />
        </button>

      </div>
    </div>
  </aside>

  <!-- Confirmação de saída (fora da sidebar, para não sumir quando ela recolhe) -->
  <Teleport to="body">
    <Transition name="saida-fade">
      <div
        v-if="confirmarSaida"
        class="saida-fundo"
        tabindex="-1"
        @click.self="cancelarSaida"
        @keydown.esc="cancelarSaida"
      >
        <div
          class="saida-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="saida-titulo"
        >
          <h3 id="saida-titulo">Sair da conta?</h3>
          <p>Você precisará fazer login novamente para acessar o Conecta Volei.</p>

          <div class="saida-acoes">
            <button
              ref="btnCancelar"
              type="button"
              class="saida-cancelar"
              @click="cancelarSaida"
            >
              Cancelar
            </button>

            <button type="button" class="saida-confirmar" @click="sair">
              Sair
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* A barra empurra a página (fica junto da tela). Ao abrir/recolher, a largura
   anima com uma curva suave e o conteúdo desliza e some/aparece junto. */
.sidebar {
  width: 250px;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  align-self: flex-start;
  height: 100vh;
  background: #0b1440;
  color: #cfd6f7;
  overflow: hidden;
  user-select: none;
  transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.sidebar-inner {
  width: 250px; /* largura fixa: o texto não reflui ao animar */
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  box-sizing: border-box;
  opacity: 1;
  transform: translateX(0);
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.3s ease;
}

/* Recolhida: sobra uma faixa fina que serve de área de hover */
.sidebar-hidden {
  width: 10px;
}

.sidebar-hidden .sidebar-inner {
  opacity: 0;
  visibility: hidden;
  transform: translateX(-24px);
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.2s ease,
    visibility 0s linear 0.35s;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 36px;
}

.logo-badge {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #f0b429;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.logo-badge img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.logo-title {
  font-weight: 800;
  font-size: 1.25rem;
  color: #fff;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* Itens maiores */
.nav-item {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px 16px;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: #cfd6f7;
  text-decoration: none;
  font: inherit;
  font-size: 1.1rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.nav-item-active {
  background: #f0b429;
  color: #0b1440;
}

/* ===== Configurações (rodapé) ===== */
.settings {
  margin-top: auto; /* empurra para baixo */
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.settings-btn {
  background: rgba(255, 255, 255, 0.06);
}

.settings-btn:hover,
.settings-btn-open {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}

.settings-label {
  flex: 1;
}

.chevron {
  transition: transform 0.25s ease;
}

.chevron.rotated {
  transform: rotate(180deg);
}

/* Botão de tema: pequeno e discreto, acima de Configurações, à esquerda */
.theme-btn {
  position: relative;
  align-self: flex-start;
  width: 32px;
  height: 32px;
  margin-left: 11px; /* alinha com os ícones do menu */
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #7f8bbd;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.theme-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #f0b429;
}

.theme-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transform: rotate(-90deg) scale(0.5);
  transition: opacity 0.25s ease, transform 0.35s ease;
}

.theme-icon.active {
  opacity: 1;
  transform: rotate(0) scale(1);
}

/* Submenu que abre para cima, acima do botão */
.settings-menu {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 0;
  opacity: 0;
  overflow: hidden;
  transition: max-height 0.3s ease, opacity 0.2s ease;
}

.settings-menu.open {
  max-height: 160px;
  opacity: 1;
}

.sub-item {
  padding-left: 22px;
  font-size: 1.05rem;
}

/* ===== Confirmação de saída ===== */
.saida-fundo {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(8, 14, 40, 0.6);
}

.saida-modal {
  width: 100%;
  max-width: 380px;
  padding: 26px 24px 20px;
  border-radius: 16px;
  background: var(--surface, #fff);
  color: var(--text, #0b1440);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.saida-modal h3 {
  margin: 0 0 8px;
  font-size: 19px;
  color: var(--text, #0b1440);
}

.saida-modal p {
  margin: 0 0 22px;
  font-size: 14.5px;
  line-height: 1.45;
  color: var(--muted, #6b7280);
}

.saida-acoes {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.saida-cancelar,
.saida-confirmar {
  padding: 10px 20px;
  border-radius: 10px;
  font: inherit;
  font-size: 14.5px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.saida-cancelar {
  border: 1.5px solid var(--border, #e5e7ef);
  background: transparent;
  color: var(--text, #0b1440);
}

.saida-cancelar:hover {
  border-color: var(--muted, #6b7280);
}

.saida-confirmar {
  border: 1.5px solid transparent;
  background: #d93025;
  color: #fff;
}

.saida-confirmar:hover {
  background: #b3261e;
}

.saida-fade-enter-active,
.saida-fade-leave-active {
  transition: opacity 0.2s ease;
}

.saida-fade-enter-from,
.saida-fade-leave-to {
  opacity: 0;
}
</style>