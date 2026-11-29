export interface Node {
    r: number
    vx: number
    vy: number
    x: number
    y: number
}

export interface Pointer {
    active: boolean
    x: number
    y: number
}

const LINK_DISTANCE = 128
const POINTER_RADIUS = 140

export function createNodes(
    width: number,
    height: number,
    random: () => number = Math.random
): Node[] {
    const count = width < 700 ? 34 : 78

    return Array.from({ length: count }, () => ({
        r: random() * 1.5 + 0.7,
        vx: (random() - 0.5) * 0.22,
        vy: (random() - 0.5) * 0.22,
        x: random() * width,
        y: random() * height,
    }))
}

export function drawMesh(
    ctx: CanvasRenderingContext2D,
    nodes: Node[],
    pointer: Pointer
) {
    drawLinks(ctx, nodes)
    drawNodes(ctx, nodes, pointer)
}

export function stepNodes(
    nodes: Node[],
    width: number,
    height: number,
    pointer: Pointer
) {
    for (const node of nodes) {
        node.x += node.vx
        node.y += node.vy
        if (node.x < 0 || node.x > width) node.vx *= -1
        if (node.y < 0 || node.y > height) node.vy *= -1
        if (pointer.active) repel(node, pointer)
    }
}

function drawLinks(ctx: CanvasRenderingContext2D, nodes: Node[]) {
    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            const a = nodes[i]
            const b = nodes[j]
            if (!a || !b) continue
            const distance = Math.hypot(a.x - b.x, a.y - b.y)
            if (distance >= LINK_DISTANCE) continue
            const strength = 1 - distance / LINK_DISTANCE
            ctx.strokeStyle = `rgba(139, 92, 246, ${strength * 0.48})`
            ctx.lineWidth = strength
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
        }
    }
}

function drawNodes(
    ctx: CanvasRenderingContext2D,
    nodes: Node[],
    pointer: Pointer
) {
    for (const node of nodes) {
        const near =
            pointer.active &&
            Math.hypot(node.x - pointer.x, node.y - pointer.y) < POINTER_RADIUS
        ctx.fillStyle = near ? '#22d3ee' : '#a78bfa'
        ctx.shadowBlur = near ? 12 : 5
        ctx.shadowColor = near ? '#22d3ee' : '#8b5cf6'
        ctx.beginPath()
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2)
        ctx.fill()
    }
    ctx.shadowBlur = 0
}

function repel(node: Node, pointer: Pointer) {
    const dx = node.x - pointer.x
    const dy = node.y - pointer.y
    const distance = Math.hypot(dx, dy)
    if (distance >= POINTER_RADIUS || distance <= 0.1) return
    const push = (POINTER_RADIUS - distance) * 0.01
    node.x += (dx / distance) * push
    node.y += (dy / distance) * push
}
