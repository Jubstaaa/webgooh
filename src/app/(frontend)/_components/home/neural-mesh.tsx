'use client'

import { type RefObject, useEffect, useRef } from 'react'

import { useMediaQuery } from '@/hooks/use-media-query'
import { cn } from '@/lib/utils'

import {
    createNodes,
    drawMesh,
    type Node,
    type Pointer,
    stepNodes,
} from './mesh'

export function NeuralMesh({ className }: { className?: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')

    useMeshAnimation(canvasRef, reduce)

    return (
        <canvas
            aria-hidden
            className={cn('pointer-events-none absolute inset-0', className)}
            ref={canvasRef}
        />
    )
}

function useMeshAnimation(
    canvasRef: RefObject<HTMLCanvasElement | null>,
    reduce: boolean
) {
    useEffect(() => {
        const canvas = canvasRef.current
        const parent = canvas?.parentElement
        const ctx = canvas?.getContext('2d')
        if (!canvas || !parent || !ctx) return

        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const pointer: Pointer = { active: false, x: -9999, y: -9999 }
        let width = 0
        let height = 0
        let nodes: Node[] = []
        let frame = 0
        let running = false

        const paint = () => {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, width, height)
            stepNodes(nodes, width, height, pointer)
            drawMesh(ctx, nodes, pointer)
        }

        const resize = () => {
            const rect = parent.getBoundingClientRect()
            width = rect.width
            height = rect.height
            canvas.width = width * dpr
            canvas.height = height * dpr
            canvas.style.width = `${width}px`
            canvas.style.height = `${height}px`
            nodes = createNodes(width, height)

            if (!running) paint()
        }

        const onPointerMove = (event: PointerEvent) => {
            const rect = canvas.getBoundingClientRect()
            const x = event.clientX - rect.left
            const y = event.clientY - rect.top
            pointer.active = x >= 0 && x <= width && y >= 0 && y <= height
            pointer.x = x
            pointer.y = y
        }

        const loop = () => {
            paint()
            frame = requestAnimationFrame(loop)
        }

        const onVisibility: IntersectionObserverCallback = entries => {
            const visible = entries.at(-1)?.isIntersecting ?? false
            if (visible && !running) {
                running = true
                loop()
            } else if (!visible && running) {
                running = false
                cancelAnimationFrame(frame)
            }
        }

        resize()

        const visibility = new IntersectionObserver(onVisibility)
        const observer = new ResizeObserver(resize)
        observer.observe(parent)

        if (!reduce) {
            window.addEventListener('pointermove', onPointerMove, {
                passive: true,
            })
            visibility.observe(parent)
        }

        return () => {
            cancelAnimationFrame(frame)
            visibility.disconnect()
            observer.disconnect()
            window.removeEventListener('pointermove', onPointerMove)
        }
    }, [canvasRef, reduce])
}
