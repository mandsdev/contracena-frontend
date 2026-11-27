import { useEffect, type RefObject } from 'react'

const DISTANCIA_MINIMA = 5

export function useArrastarParaRolar(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const elemento = ref.current
    if (!elemento) return
    const lista: HTMLElement = elemento

    let segurando = false
    let arrastou = false
    let inicioX = 0
    let rolagemInicial = 0
    let ponteiro = -1

    function aoApertar(e: PointerEvent) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      segurando = true
      arrastou = false
      inicioX = e.clientX
      rolagemInicial = lista.scrollLeft
      ponteiro = e.pointerId
    }

    function aoMover(e: PointerEvent) {
      if (!segurando) return
      const distancia = e.clientX - inicioX
      if (!arrastou && Math.abs(distancia) > DISTANCIA_MINIMA) {
        arrastou = true
        lista.classList.add('arrastando')
        lista.setPointerCapture(ponteiro)
      }
      if (arrastou) lista.scrollLeft = rolagemInicial - distancia
    }

    function aoSoltar() {
      if (!segurando) return
      segurando = false
      if (arrastou) {
        lista.classList.remove('arrastando')
        if (lista.hasPointerCapture(ponteiro)) lista.releasePointerCapture(ponteiro)
        setTimeout(() => {
          arrastou = false
        }, 0)
      }
    }

    function aoClicar(e: MouseEvent) {
      if (arrastou) {
        e.preventDefault()
        e.stopPropagation()
      }
    }

    function semArrastarImagem(e: DragEvent) {
      e.preventDefault()
    }

    lista.addEventListener('pointerdown', aoApertar)
    lista.addEventListener('pointermove', aoMover)
    lista.addEventListener('pointerup', aoSoltar)
    lista.addEventListener('pointercancel', aoSoltar)
    lista.addEventListener('click', aoClicar, true)
    lista.addEventListener('dragstart', semArrastarImagem)

    return () => {
      lista.removeEventListener('pointerdown', aoApertar)
      lista.removeEventListener('pointermove', aoMover)
      lista.removeEventListener('pointerup', aoSoltar)
      lista.removeEventListener('pointercancel', aoSoltar)
      lista.removeEventListener('click', aoClicar, true)
      lista.removeEventListener('dragstart', semArrastarImagem)
    }
  }, [ref])
}
