import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/useReveal'

type Node = { x: number; y: number; layer: number; phase: number; heat: number }
type Edge = { a: number; b: number }
type Signal = { edge: number; t: number; speed: number }

const LAYERS = [5, 8, 10, 10, 8, 4]

function readColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '245 245 247'
}

/**
 * A small feed-forward network drawn on a canvas. Signals travel from layer
 * to layer; nodes near the pointer activate and fire more often. It sits
 * behind the portrait and stops when the hero is off screen.
 */
export function NeuralField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return
    const ctx: CanvasRenderingContext2D = context

    const reduced = prefersReducedMotion()
    let width = 0
    let height = 0
    let nodes: Node[] = []
    let edges: Edge[] = []
    let outgoing: number[][] = []
    let signals: Signal[] = []
    let frame = 0
    let running = false
    let visible = true
    let last = performance.now()
    const pointer = { x: -9999, y: -9999, active: false }
    const parallax = { x: 0, y: 0, tx: 0, ty: 0 }
    let nodeRgb = readColor('--node')
    let glowRgb = readColor('--glow')

    function build() {
      const rect = canvas!.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Deterministic layout so the picture is the same on every visit.
      let seed = 7
      const random = () => {
        seed = (seed * 16807) % 2147483647
        return seed / 2147483647
      }

      nodes = []
      const left = width * 0.06
      const right = width * 0.96
      LAYERS.forEach((count, layer) => {
        const x = left + ((right - left) * layer) / (LAYERS.length - 1)
        const span = height * (0.42 + 0.36 * Math.sin((Math.PI * (layer + 0.5)) / LAYERS.length))
        const top = height * 0.5 - span / 2
        for (let i = 0; i < count; i++) {
          const y = top + (span * (i + 0.5)) / count + (random() - 0.5) * 14
          nodes.push({ x: x + (random() - 0.5) * 22, y, layer, phase: random() * Math.PI * 2, heat: 0 })
        }
      })

      edges = []
      outgoing = nodes.map(() => [])
      nodes.forEach((node, index) => {
        if (node.layer === LAYERS.length - 1) return
        const next = nodes
          .map((other, j) => ({ j, d: Math.abs(other.y - node.y), other }))
          .filter(({ other }) => other.layer === node.layer + 1)
          .sort((p, q) => p.d - q.d)
          .slice(0, 3)
        next.forEach(({ j }) => {
          outgoing[index].push(edges.length)
          edges.push({ a: index, b: j })
        })
      })
      signals = []
    }

    function position(node: Node, time: number) {
      const drift = reduced ? 0 : 1
      return {
        x: node.x + Math.sin(time * 0.0004 + node.phase) * 3 * drift + parallax.x * (0.4 + node.layer * 0.12),
        y: node.y + Math.cos(time * 0.0005 + node.phase) * 4 * drift + parallax.y * (0.4 + node.layer * 0.12),
      }
    }

    function fire(nodeIndex: number) {
      for (const edge of outgoing[nodeIndex]) {
        if (signals.length > 90) return
        signals.push({ edge, t: 0, speed: 0.0007 + Math.random() * 0.0006 })
      }
    }

    function draw(time: number) {
      const dt = Math.min(time - last, 50)
      last = time
      parallax.x += (parallax.tx - parallax.x) * 0.05
      parallax.y += (parallax.ty - parallax.y) * 0.05

      ctx.clearRect(0, 0, width, height)
      const points = nodes.map((node) => position(node, time))

      // Pointer heats the nodes it passes over.
      nodes.forEach((node, index) => {
        const p = points[index]
        const d = pointer.active ? Math.hypot(p.x - pointer.x, p.y - pointer.y) : 9999
        const target = d < 110 ? 1 - d / 110 : 0
        node.heat += (Math.max(target, node.heat * 0.985) - node.heat) * 0.12
        if (!reduced && target > 0.55 && Math.random() < 0.06) fire(index)
      })

      // Ambient activity: the input layer fires now and then.
      if (!reduced && Math.random() < 0.035) {
        const inputs = nodes.map((node, index) => (node.layer === 0 ? index : -1)).filter((i) => i >= 0)
        fire(inputs[Math.floor(Math.random() * inputs.length)])
      }

      // Edges
      ctx.lineWidth = 1
      edges.forEach((edge) => {
        const a = points[edge.a]
        const b = points[edge.b]
        const heat = Math.max(nodes[edge.a].heat, nodes[edge.b].heat)
        ctx.strokeStyle = heat > 0.05 ? `rgb(${glowRgb} / ${0.08 + heat * 0.35})` : `rgb(${nodeRgb} / 0.07)`
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      })

      // Signals
      signals = signals.filter((signal) => {
        signal.t += signal.speed * dt
        const edge = edges[signal.edge]
        if (signal.t >= 1) {
          nodes[edge.b].heat = Math.min(1, nodes[edge.b].heat + 0.45)
          if (Math.random() < 0.5) fire(edge.b)
          return false
        }
        const a = points[edge.a]
        const b = points[edge.b]
        const x = a.x + (b.x - a.x) * signal.t
        const y = a.y + (b.y - a.y) * signal.t
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 7)
        gradient.addColorStop(0, `rgb(${glowRgb} / 0.9)`)
        gradient.addColorStop(1, `rgb(${glowRgb} / 0)`)
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(x, y, 7, 0, Math.PI * 2)
        ctx.fill()
        return true
      })

      // Nodes
      nodes.forEach((node, index) => {
        const p = points[index]
        const r = 2 + node.heat * 2.2
        if (node.heat > 0.05) {
          ctx.fillStyle = `rgb(${glowRgb} / ${node.heat * 0.22})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, r + 9 * node.heat, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = node.heat > 0.05 ? `rgb(${glowRgb} / ${0.5 + node.heat * 0.5})` : `rgb(${nodeRgb} / 0.28)`
        ctx.beginPath()
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    function loop(time: number) {
      draw(time)
      if (running) frame = requestAnimationFrame(loop)
    }

    function start() {
      if (running || reduced || !visible || document.hidden) return
      running = true
      last = performance.now()
      frame = requestAnimationFrame(loop)
    }

    function stop() {
      running = false
      cancelAnimationFrame(frame)
    }

    build()
    draw(performance.now())
    start()

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
      parallax.tx = ((event.clientX / window.innerWidth) - 0.5) * -14
      parallax.ty = ((event.clientY / window.innerHeight) - 0.5) * -10
    }
    const onLeave = () => {
      pointer.active = false
    }
    const onResize = () => {
      build()
      draw(performance.now())
    }
    const onVisibility = () => (document.hidden ? stop() : start())

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    intersection.observe(canvas)

    // Theme changes swap the colours read from CSS variables.
    const themeObserver = new MutationObserver(() => {
      nodeRgb = readColor('--node')
      glowRgb = readColor('--glow')
      if (!running) draw(performance.now())
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    const resizeObserver = new ResizeObserver(onResize)
    resizeObserver.observe(canvas)

    window.addEventListener('pointermove', onPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      intersection.disconnect()
      themeObserver.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}
