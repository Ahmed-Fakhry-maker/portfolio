import { noise3 } from './noise.ts'

export type Rgb = [number, number, number]

/** The page's colours as numbers, read from the CSS for the palette in use. */
export interface Palette {
  dark: boolean
  accent: Rgb
  accentEnd: Rgb
}

/** Local canvas position, with strength easing back to zero on release. */
export interface Pointer {
  x: number
  y: number
  strength: number
  touch: boolean
}

const mix = (a: Rgb, b: Rgb, k: number): Rgb => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
]
const rgba = ([r, g, b]: Rgb, a: number) => `rgb(${r | 0} ${g | 0} ${b | 0} / ${a})`

const levels = 18
let field = new Float32Array(0)

/**
 * Draws a slowly changing height map in the theme's accents, every fourth line stronger.
 * A finger or mouse raises a hill. Sizes are in CSS pixels, t in seconds.
 */
export function drawContours(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  colours: Palette,
  pointer: Pointer,
) {
  ctx.clearRect(0, 0, w, h)
  const cell = w < 700 ? 12 : 16
  const cols = Math.ceil(w / cell) + 1
  const rows = Math.ceil(h / cell) + 1
  if (field.length !== cols * rows) field = new Float32Array(cols * rows)

  // Keep the moving lines visible around the fingertip even on a narrow screen.
  const radius = Math.min(w, 900) * 0.16
  const r2 = (pointer.touch ? Math.max(88, radius) : radius) ** 2
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = i * cell
      const y = j * cell
      let v = noise3(x * 0.0018, y * 0.0018, t * 0.035) + 0.35 * noise3(x * 0.005, y * 0.005, t * 0.05 + 9)
      if (pointer.strength > 0.01) {
        const dx = x - pointer.x
        const dy = y - pointer.y
        v += 0.55 * pointer.strength * Math.exp(-(dx * dx + dy * dy) / r2)
      }
      field[j * cols + i] = v
    }
  }

  // Marching squares: in each cell the line at one height runs between the edges whose two corners
  // lie on either side of it, at the point found by straight-line interpolation.
  ctx.lineJoin = 'round'
  for (let l = 0; l < levels; l++) {
    const level = -1 + (l + 0.5) * (2.2 / levels)
    const major = l % 4 === 1
    ctx.beginPath()
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = field[j * cols + i] // top left
        const b = field[j * cols + i + 1] // top right
        const d = field[(j + 1) * cols + i] // bottom left
        const e = field[(j + 1) * cols + i + 1] // bottom right
        const kind = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (e > level ? 2 : 0) | (d > level ? 1 : 0)
        if (kind === 0 || kind === 15) continue
        const x = i * cell
        const y = j * cell
        const topX = x + cell * ((level - a) / (b - a))
        const rightY = y + cell * ((level - b) / (e - b))
        const bottomX = x + cell * ((level - d) / (e - d))
        const leftY = y + cell * ((level - a) / (d - a))
        const right = x + cell
        const bottom = y + cell
        switch (kind) {
          case 1:
          case 14:
            ctx.moveTo(x, leftY)
            ctx.lineTo(bottomX, bottom)
            break
          case 2:
          case 13:
            ctx.moveTo(bottomX, bottom)
            ctx.lineTo(right, rightY)
            break
          case 3:
          case 12:
            ctx.moveTo(x, leftY)
            ctx.lineTo(right, rightY)
            break
          case 4:
          case 11:
            ctx.moveTo(topX, y)
            ctx.lineTo(right, rightY)
            break
          case 6:
          case 9:
            ctx.moveTo(topX, y)
            ctx.lineTo(bottomX, bottom)
            break
          case 7:
          case 8:
            ctx.moveTo(x, leftY)
            ctx.lineTo(topX, y)
            break
          case 5:
            ctx.moveTo(x, leftY)
            ctx.lineTo(topX, y)
            ctx.moveTo(bottomX, bottom)
            ctx.lineTo(right, rightY)
            break
          case 10:
            ctx.moveTo(x, leftY)
            ctx.lineTo(bottomX, bottom)
            ctx.moveTo(topX, y)
            ctx.lineTo(right, rightY)
            break
        }
      }
    }
    const colour = mix(colours.accent, colours.accentEnd, l / (levels - 1))
    // As strong as the lines can be with every grey text over them still easy to read (4.5:1).
    const strength = colours.dark ? (major ? 0.11 : 0.065) : major ? 0.15 : 0.09
    ctx.strokeStyle = rgba(colour, strength)
    ctx.lineWidth = major ? 1.2 : 0.8
    ctx.stroke()
  }
}
