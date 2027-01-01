type Pen = CanvasRenderingContext2D
type Scene = {
  ctx: Pen
  width: number
  height: number
  time: number
  x: number
  y: number
  power: number
}

const turn = 2 * Math.PI
const { sin, cos } = Math

// A smooth falloff in logical pixels. The same gesture covers more of a phone screen.
function near(scene: Scene, x: number, y: number, radius = 146) {
  const distance = ((x - scene.x) ** 2 + (y - scene.y) ** 2) / radius ** 2
  return distance > 6 ? 0 : scene.power * Math.exp(-distance)
}

function line(c: Pen, ...points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.stroke()
}

function circle(c: Pen, x: number, y: number, r: number, fill = false) {
  c.beginPath()
  c.arc(x, y, r, 0, turn)
  if (fill) c.fill()
  else c.stroke()
}

// Mavora: taped parcels rise from a staggered isometric packing floor.
function parcels(scene: Scene) {
  const { ctx: c, width, height, time } = scene
  for (let row = -1; row * 62 < height + 80; row++) {
    for (let col = -1; col * 112 < width + 90; col++) {
      const x = col * 112 + (row % 2) * 56 + 22
      const y = row * 62 + 38
      const lift = near(scene, x, y, 115)
      const top = -10 - 4 * cos(col * 6.8 + row * 4 + time * 0.62) - lift * 26
      c.save()
      c.translate(x, y)
      c.globalAlpha = 0.27
      line(c, -56, 0, 0, 31, 56, 0)
      c.globalAlpha = 0.46 + lift * 0.38
      line(c, -27, top, 0, top - 15, 27, top, 0, top + 15, -27, top, -27, 12, 0, 27, 27, 12, 27, top)
      line(c, 0, top + 15, 0, 27)
      line(c, -14, top - 7.8, 13, top + 7.8, 13, top + 15)
      c.beginPath()
      c.moveTo(0, top + 15)
      c.lineTo(27, top)
      c.lineTo(27, 12)
      c.lineTo(0, 27)
      c.globalAlpha = 0.12 + lift * 0.22
      c.fill()
      c.restore()
    }
  }
}

// Perch: bend the task timelines and tick the stops closest to the pointer.
function tasks(scene: Scene) {
  const { ctx: c, width, height, time } = scene
  for (let row = -1; row * 58 < height + 70; row++) {
    const base = row * 58 + 32
    const at = (x: number) =>
      base + 19 * sin(x / 115 + row * 0.74 + time * 0.43) - 18 * near(scene, x, base, 125)
    c.globalAlpha = 0.46
    c.beginPath()
    for (let x = -28; x <= width + 36; x += 8) c.lineTo(x, at(x))
    c.stroke()
    for (let x = (row % 2) * 60 - 42; x < width + 50; x += 144) {
      const y = at(x)
      const focus = near(scene, x, y)
      c.clearRect(x - 11, y - 9, 22, 18)
      c.globalAlpha = Math.min(1, 0.7 + focus)
      circle(c, x, y, 11)
      if (focus > 0.2 || (x + row * 11) % 5 < 2) {
        line(c, x - 4.5, y, x - 1, y + 3.5, x + 5, y - 3)
        c.globalAlpha = 0.13 + 0.36 * focus
        circle(c, x, y, 10, true)
      }
      const runner = x + 72 + 42 * sin(time + row)
      c.globalAlpha = 0.9
      circle(c, runner, at(runner), 2.8, true)
    }
  }
}

// FrameLab: artboards square up, enlarge and reveal guides as the pointer passes.
function frames(scene: Scene) {
  const { ctx: c, width, height, time } = scene
  for (let row = -1; row * 102 < height + 80; row++) {
    for (let col = -1; col * 132 < width + 100; col++) {
      const x = col * 132 + (row % 2) * 68 + 60
      const y = row * 102 + 54
      const focus = near(scene, x, y, 155)
      const wide = (col + row) % 2 === 0
      c.save()
      c.translate(x, y)
      c.rotate((wide ? 1 : -1) * (0.22 + 0.08 * sin(col + row + time * 0.46)) * (1 - focus))
      c.scale(1 + focus * 0.27, 1 + focus * 0.27)
      const a = wide ? 36 : 24
      const b = wide ? 23 : 32
      c.globalAlpha = 0.48 + focus * 0.38
      c.strokeRect(-a, -b, a * 2, b * 2)
      for (const i of [-1, 1]) {
        for (const j of [-1, 1]) {
          c.clearRect(i * a - 3, j * b - 3, 6, 6)
          c.strokeRect(i * a - 3, j * b - 3, 6, 6)
        }
      }
      if (wide) {
        c.strokeRect(-a + 9, -b + 9, 22, 28)
        line(c, 2, -10, 26, -10)
        line(c, 2, -2, 19, -2)
        line(c, 2, 6, 24, 6)
      } else {
        c.fillRect(-14, -21, 20, 4)
        for (let i = 0; i < 4; i++) c.fillRect(-14, -9 + 7 * i, i === 3 ? 17 : 28, 1.6)
      }
      c.globalAlpha = Math.min(0.85, focus)
      line(c, -a - 16, 0, a + 16, 0)
      line(c, 0, -b - 16, 0, b + 16)
      c.restore()
    }
  }
}

// Paylane: a rising column of budget bars carries a continuous forecast line.
function forecast(scene: Scene) {
  const { ctx: c, width, height, time } = scene
  for (let base = 103; base < height + 130; base += 116) {
    c.globalAlpha = 0.23
    line(c, -30, base, width + 30, base)
    c.beginPath()
    for (let x = -40; x < width + 60; x += 21) {
      const wave = 13 * sin(x / 52 + time * 0.6 + base) + 10 * cos(x / 26 - time * 0.5)
      const boost = near(scene, x, base - 50, 110)
      const top = base - 42 - wave - boost * 38
      c.globalAlpha = 0.27 + boost * 0.37
      c.fillRect(x - 5, top, 10, base - top)
      const forecastY = top - 14 - 6 * sin(x / 70)
      c.lineTo(x, forecastY)
      if ((x + 40) % 84 === 0) {
        c.globalAlpha = 0.88
        c.fillRect(x - 2.5, forecastY - 2.5, 5, 5)
      }
    }
    c.lineWidth = 1.8
    c.globalAlpha = 0.8
    c.stroke()
  }
}

// Ummah Academy: interlocking eight-point rosettes open and turn around their centres.
function rosettes(scene: Scene) {
  const { ctx: c, width, height, time } = scene
  for (let row = -1; row * 96 < height + 68; row++) {
    for (let col = -1; col * 96 < width + 68; col++) {
      const x = col * 96 + 48
      const y = row * 96 + 54
      const focus = near(scene, x, y, 135)
      c.save()
      c.translate(x, y)
      c.globalAlpha = 0.37
      for (let i = 0; i < 4; i++) {
        line(c, 0, -48, 20, -28, 48, -28, 48, -48, 28, -48, 28, -20, 48, 0)
        c.rotate(turn / 4)
      }
      c.rotate(((col + row) % 2 ? 1 : -1) * (focus * 0.68 + 0.045 * sin(time * 0.75)))
      const r = 33 + 10 * focus
      c.globalAlpha = 0.58 + 0.3 * focus
      c.beginPath()
      for (let i = 0; i < 16; i++) {
        const size = i % 2 ? 18 : r
        c.lineTo(size * cos(i * turn / 16), size * sin(i * turn / 16))
      }
      c.closePath()
      c.stroke()
      c.globalAlpha = 0.11 + 0.12 * focus
      c.fill()
      c.globalAlpha = 0.62
      c.strokeRect(-9, -9, 18, 18)
      c.rotate(turn / 8)
      c.strokeRect(-9, -9, 18, 18)
      c.restore()
    }
  }
}

// Cinema Gate: scrub the film through the projector and bend the strip into the light.
function film(scene: Scene) {
  const { ctx: c, width, height, time, x: cursor, power } = scene
  for (let row = -1; row * 122 < height + 70; row++) {
    const base = row * 122 + 59
    const slide = ((cursor / width - 0.5) * 125 * power + time * 7) * (row % 2 ? -1 : 1)
    const at = (x: number) =>
      base + 24 * sin(x / 152 + row * 2 + time * 0.21) - 23 * near(scene, x, base, 180)
    for (let x = (slide % 96) - 144; x < width + 100; x += 96) {
      const y = at(x)
      const focus = near(scene, x, y, 130)
      c.save()
      c.translate(x, y)
      c.rotate(Math.atan2(at(x + 48) - at(x - 48), 96))
      c.globalAlpha = 0.38 + focus * 0.32
      c.fillRect(-49, -39, 98, 78)
      c.clearRect(-43, -26, 86, 52)
      for (let i = -42; i < 48; i += 12) {
        c.clearRect(i - 3, -35, 6, 5)
        c.clearRect(i - 3, 30, 6, 5)
      }
      c.globalAlpha = 0.3 * focus
      c.fillRect(-43, -26, 86, 52)
      c.restore()
    }
  }
}

// Joy Studio: original pixel sprites and sparks scatter away from the player.
const sprites = [
  ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'],
  ['0001000', '0011100', '0111110', '1101011', '1111111', '0100010', '1000001'],
  ['0011100', '0100010', '1000001', '1001001', '1000001', '0100010', '0011100'],
  ['0001000', '0001000', '0011100', '1111111', '0011100', '0001000', '0001000'],
]
function arcade(scene: Scene) {
  const { ctx: c, width, height, time } = scene
  for (let row = -1; row * 55 < height + 90; row++) {
    for (let col = -1; col * 86 < width + 90; col++) {
      const x = col * 86 + (row % 2) * 42 + 22
      const y = row * 55 + 25
      const focus = near(scene, x, y, 120)
      const phase = col * 5 + row * 3 + time * 1.25
      const angle = Math.atan2(y - scene.y, x - scene.x)
      const left = Math.round(x + 42 * cos(angle) * focus)
      const top = Math.round(y + 42 * sin(angle) * focus + sin(phase) * 6)
      const size = 3 + Math.floor(1.7 * focus)
      const sprite = sprites[Math.abs(col + row * 3) % sprites.length]
      c.globalAlpha = Math.min(1, 0.55 + sin(phase) * 0.2 + focus * 0.5)
      for (let j = 0; j < sprite.length; j++) {
        for (let i = 0; i < 7; i++) {
          if (sprite[j][i] === '1') c.fillRect(left + (i - 3) * size, top + (j - 3) * size, size, size)
        }
      }
      c.globalAlpha = 0.54 + 0.33 * cos(phase)
      c.fillRect(left + 27, top + 20, 4, 4)
      c.fillRect(left + 50, top - 12, 2, 2)
    }
  }
}

export const patterns: Record<string, (scene: Scene) => void> = {
  mavora: parcels,
  perch: tasks,
  framelab: frames,
  paylane: forecast,
  ummah: rosettes,
  'cinema-gate': film,
  'joy-studio': arcade,
}
