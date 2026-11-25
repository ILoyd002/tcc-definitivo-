import { ref } from 'vue'
import '../theme.css' // garante que as variáveis de cor sempre sejam carregadas

const THEME_KEY = 'voleitcc_theme'

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch (e) {}
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// Estado compartilhado entre todos os componentes (cada view tem seu Sidebar)
const theme = ref(getInitialTheme())

function applyTheme(value) {
  document.documentElement.setAttribute('data-theme', value)
}

// Aplica já no carregamento do módulo
applyTheme(theme.value)

export function useTheme() {
  const isDark = () => theme.value === 'dark'

  function toggleTheme() {
    theme.value = isDark() ? 'light' : 'dark'
    applyTheme(theme.value)
    try {
      localStorage.setItem(THEME_KEY, theme.value)
    } catch (e) {}
  }

  return { theme, isDark, toggleTheme }
}