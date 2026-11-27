import { ref, onMounted, onBeforeUnmount } from 'vue'

// Recolhe a sidebar quando o cursor sai de cima dela (após `timeout` ms).
// Recolhida, ela reabre ao levar o cursor até a borda esquerda da tela.
//
// O estado (aberta/recolhida, posição do mouse) é COMPARTILHADO entre as telas:
// cada tela cria sua própria Sidebar, então, sem isso, a barra recomeçaria
// recolhida a cada clique no menu. Assim ela continua aberta depois de
// escolher uma tela e só recolhe quando o cursor sai de cima dela.
//
//   width       = largura da barra aberta (igual ao CSS do Sidebar.vue)
//   edge        = distância da borda esquerda que reabre a barra
//   startHidden = true: ao abrir/recarregar o site, a barra já nasce recolhida
let shared = null

export function useIdleSidebar(
  timeout = 3000,
  { width = 250, edge = 24, startHidden = true } = {}
) {
  if (!shared) {
    shared = {
      visible: ref(!startHidden),
      hovering: ref(false), // mouse/foco dentro da sidebar
      lastX: Infinity, // última posição horizontal conhecida do mouse
    }
  }
  const { visible, hovering } = shared
  let timer = null

  const schedule = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      // Só recolhe se o mouse e o foco estiverem fora da barra
      if (!hovering.value && shared.lastX > width) visible.value = false
    }, timeout)
  }

  const open = () => {
    visible.value = true
    clearTimeout(timer)
  }

  const onMove = (e) => {
    shared.lastX = e.clientX

    if (!visible.value) {
      // Recolhida: reabre ao encostar na borda esquerda
      if (shared.lastX <= edge) {
        hovering.value = true
        open()
      }
      return
    }

    hovering.value = shared.lastX <= width
    if (hovering.value) clearTimeout(timer)
    else schedule()
  }

  const onActivity = () => {
    // Recolhida: nenhuma outra atividade reabre, só o mouse na borda
    if (!visible.value) return
    schedule()
  }

  const others = ['mousedown', 'keydown', 'scroll', 'touchstart']

  onMounted(() => {
    window.addEventListener('mousemove', onMove, { passive: true })
    others.forEach((ev) =>
      window.addEventListener(ev, onActivity, { passive: true })
    )
    if (visible.value) schedule()
  })

  onBeforeUnmount(() => {
    window.removeEventListener('mousemove', onMove)
    others.forEach((ev) => window.removeEventListener(ev, onActivity))
    clearTimeout(timer)
  })

  // Usados pelo Sidebar.vue (mouse e foco por teclado)
  const onEnter = () => {
    hovering.value = true
    open()
  }

  const onLeave = () => {
    hovering.value = false
    schedule()
  }

  return { visible, onEnter, onLeave }
}