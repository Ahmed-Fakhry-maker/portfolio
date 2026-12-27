/* 3D simplex noise, after Stefan Gustavson's public domain version. Returns about -1 to 1. */

const grad = [
  [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
  [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
  [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
]

const perm = new Uint8Array(512)
{
  // A fixed shuffle, so the picture is the same on every visit.
  const p = Array.from({ length: 256 }, (_, i) => i)
  let seed = 7
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647
    const j = seed % (i + 1)
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]
}

const F3 = 1 / 3
const G3 = 1 / 6
const gx = Int8Array.from(grad, (g) => g[0])
const gy = Int8Array.from(grad, (g) => g[1])
const gz = Int8Array.from(grad, (g) => g[2])

// Called thousands of times a frame, so it makes no arrays.
function corner(x: number, y: number, z: number, hash: number): number {
  let f = 0.6 - x * x - y * y - z * z
  if (f <= 0) return 0
  const g = hash % 12
  f *= f
  return f * f * (gx[g] * x + gy[g] * y + gz[g] * z)
}

export function noise3(x: number, y: number, z: number): number {
  const s = (x + y + z) * F3
  const i = Math.floor(x + s)
  const j = Math.floor(y + s)
  const k = Math.floor(z + s)
  const t = (i + j + k) * G3
  const x0 = x - (i - t)
  const y0 = y - (j - t)
  const z0 = z - (k - t)

  // The second and third corners of the simplex the point is in. Set one by one: this runs thousands
  // of times a frame, and arrays here would slow it down.
  let i1 = 0
  let j1 = 0
  let k1 = 0
  let i2 = 1
  let j2 = 1
  let k2 = 1
  if (x0 >= y0) {
    if (y0 >= z0) {
      i1 = 1
      k2 = 0
    } else if (x0 >= z0) {
      i1 = 1
      j2 = 0
    } else {
      k1 = 1
      j2 = 0
    }
  } else if (y0 < z0) {
    k1 = 1
    i2 = 0
  } else if (x0 < z0) {
    j1 = 1
    i2 = 0
  } else {
    j1 = 1
    k2 = 0
  }

  const ii = i & 255
  const jj = j & 255
  const kk = k & 255
  return (
    32 *
    (corner(x0, y0, z0, perm[ii + perm[jj + perm[kk]]]) +
      corner(x0 - i1 + G3, y0 - j1 + G3, z0 - k1 + G3, perm[ii + i1 + perm[jj + j1 + perm[kk + k1]]]) +
      corner(x0 - i2 + 2 * G3, y0 - j2 + 2 * G3, z0 - k2 + 2 * G3, perm[ii + i2 + perm[jj + j2 + perm[kk + k2]]]) +
      corner(x0 - 1 + 3 * G3, y0 - 1 + 3 * G3, z0 - 1 + 3 * G3, perm[ii + 1 + perm[jj + 1 + perm[kk + 1]]]))
  )
}
