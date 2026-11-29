import { describe, expect, test } from 'bun:test'

import { createNodes, type Node, stepNodes } from './mesh'

const still = (overrides: Partial<Node> = {}): Node => ({
    r: 1,
    vx: 0,
    vy: 0,
    x: 100,
    y: 100,
    ...overrides,
})

describe('createNodes', () => {
    test('uses fewer nodes on narrow screens', () => {
        expect(createNodes(699, 400)).toHaveLength(34)
        expect(createNodes(700, 400)).toHaveLength(78)
    })

    test('derives every node from the random source', () => {
        const [node] = createNodes(1000, 500, () => 0.5)

        expect(node).toEqual({ r: 1.45, vx: 0, vy: 0, x: 500, y: 250 })
    })
})

describe('stepNodes', () => {
    test('moves a node by its velocity', () => {
        const nodes = [still({ vx: 1, vy: -2 })]

        stepNodes(nodes, 200, 200, { active: false, x: 0, y: 0 })

        expect(nodes[0]).toMatchObject({ x: 101, y: 98 })
    })

    test('bounces off the edges', () => {
        const nodes = [still({ vx: 5, x: 199 })]

        stepNodes(nodes, 200, 200, { active: false, x: 0, y: 0 })

        expect(nodes[0]?.vx).toBe(-5)
    })

    test('pushes nodes away from an active pointer', () => {
        const nodes = [still()]

        stepNodes(nodes, 200, 200, { active: true, x: 90, y: 100 })

        expect(nodes[0]?.x).toBeGreaterThan(100)
        expect(nodes[0]?.y).toBe(100)
    })

    test('ignores nodes beyond the pointer radius and an inactive pointer', () => {
        const far = [still()]
        stepNodes(far, 400, 400, { active: true, x: 300, y: 300 })
        const idle = [still()]
        stepNodes(idle, 400, 400, { active: false, x: 99, y: 100 })

        expect(far[0]).toMatchObject({ x: 100, y: 100 })
        expect(idle[0]).toMatchObject({ x: 100, y: 100 })
    })
})
