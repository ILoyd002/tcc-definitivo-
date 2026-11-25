import { ref, onMounted, onBeforeUnmount } from 'vue'

// Recolhe a sidebar após `timeout` ms sem atividade.
// Quando recolhida, ela só expande ao passar o cursor em cima dela (onEnter).
export function useIdleSidebar(timeout = 3000) {
  const visible = ref(true)
  const hovering = ref(false) // mouse/foco dentro da sidebar
  let timer = null

  const schedule = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (!hovering.value) visible.value = false
    }, timeout)
  }

  const onActivity = () => {
    // Recolhida: nenhuma atividade na página a reabre, só o hover na barra
    if (!visible.value) return
    schedule()
  }

  const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart']

  onMounted(() => {
    events.forEach((ev) =>
      window.addEventListener(ev, onActivity, { passive: true })
    )
    schedule()
  })

  onBeforeUnmount(() => {
    events.forEach((ev) => window.removeEventListener(ev, onActivity))
    clearTimeout(timer)
  })

  const onEnter = () => {
    hovering.value = true
    visible.value = true
    clearTimeout(timer)
  }

  const onLeave = () => {
    hovering.value = false
    schedule()
  }

  return { visible, onEnter, onLeave }
}