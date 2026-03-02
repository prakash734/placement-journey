import { useEffect, useRef } from 'react'

const PARTICLE_COUNT = 65

// Neon cyan + indigo gaming palette
const NEON_HUES = [185, 190, 195, 210, 220, 245, 250]

function randomBetween(a, b) {
    return a + Math.random() * (b - a)
}

export default function ParticleCanvas() {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')

        let width = canvas.offsetWidth
        let height = canvas.offsetHeight
        canvas.width = width
        canvas.height = height

        const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
            x: randomBetween(0, width),
            y: randomBetween(0, height),
            r: randomBetween(0.8, 2.8),
            dx: randomBetween(-0.45, 0.45),
            dy: randomBetween(-0.45, 0.45),
            alpha: randomBetween(0.25, 0.85),
            color: `hsl(${NEON_HUES[Math.floor(Math.random() * NEON_HUES.length)]}, 90%, 70%)`,
        }))

        let rafId

        function draw() {
            ctx.clearRect(0, 0, width, height)

            // Draw connecting lines
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x
                    const dy = particles[i].y - particles[j].y
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    if (dist < 120) {
                        ctx.beginPath()
                        ctx.strokeStyle = `rgba(6, 182, 212, ${(1 - dist / 120) * 0.3})`
                        ctx.lineWidth = 0.6
                        ctx.moveTo(particles[i].x, particles[i].y)
                        ctx.lineTo(particles[j].x, particles[j].y)
                        ctx.stroke()
                    }
                }
            }

            // Draw dots
            particles.forEach(p => {
                ctx.beginPath()
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
                ctx.fillStyle = p.color
                ctx.globalAlpha = p.alpha
                ctx.fill()
                ctx.globalAlpha = 1
            })

            // Move
            particles.forEach(p => {
                p.x += p.dx
                p.y += p.dy
                if (p.x < 0) p.x = width
                if (p.x > width) p.x = 0
                if (p.y < 0) p.y = height
                if (p.y > height) p.y = 0
            })

            rafId = requestAnimationFrame(draw)
        }

        draw()

        const observer = new ResizeObserver(() => {
            width = canvas.offsetWidth
            height = canvas.offsetHeight
            canvas.width = width
            canvas.height = height
        })
        observer.observe(canvas)

        return () => {
            cancelAnimationFrame(rafId)
            observer.disconnect()
        }
    }, [])

    return <canvas className="particles" ref={canvasRef} />
}
