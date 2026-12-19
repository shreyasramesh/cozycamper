import * as T from 'three'
import { batch, box, cyl, group, label, pi, poly, rock, stick, V } from './art'
import {
  edge,
  elevation,
  fork,
  lookout,
  nearRoad,
  pad,
  pathDist,
  pathX,
  road,
  seed,
  sites,
  smooth,
  type Obstacle,
  type Site,
} from './land'
const rand = seed(824),
  pick = (palette: string[]) => palette[Math.floor(rand() * palette.length)]
const sandy = ['#dd7840', '#f59853', '#b95637', '#f8a45d', '#ae5232']
const greens = ['#6f852e', '#74833b', '#526737', '#425b36', '#7f8c47']
export function makeWorld(scene: T.Scene, small: boolean) {
  const obstacles: Obstacle[] = []
  const ground = group(scene)
  const c = new T.Color(),
    gold = new T.Color('#ffc375'),
    cliff = new T.Color('#a74334')
  for (let j = -100; j < 540; j += 40) {
    const pos: number[] = [],
      idx: number[] = [],
      col: number[] = []
    for (let k = 0; k <= 40; k++) {
      const s = j + k
      for (let i = -166; i <= 166; i++) {
        const x = i,
          h = elevation(x, s),
          n = pos.length / 3
        pos.push(x, h, -s)
        const noise =
          Math.sin(0.07 * x + 0.28 * s) + Math.cos(0.33 * x - 0.13 * s) + Math.sin(0.21 * s - 0.38 * x)
        c.set('#e58149')
          .lerp(gold, 0.25 + 0.088 * noise + 0.22 * (1 - smooth(9, 15, pad(x, s))))
          .lerp(cliff, 1 - smooth(-4, 1, edge(x, s)))
          .multiplyScalar(0.94 + rand() * 0.1)
        col.push(c.r, c.g, c.b)
        if (k > 0 && i > -166) idx.push(n - 334, n - 333, n, n - 334, n, n - 1)
      }
    }
    poly(ground, pos, col, idx)
  }
  box(ground, '#bf5c3e', 0, -55, -210, 1800, 2, 1800).castShadow = false
  function ribbon(from: number, to: number, i: Site, foot = false) {
    const pos: number[] = [],
      idx: number[] = [],
      col: number[] = []
    const offsets = foot
      ? [-1, 0, 1]
      : [-3.5, -2.9, -1.48, -1.22, -0.81, -0.48, 0.48, 0.81, 1.22, 1.48, 2.9, 3.5]
    const colors = foot
      ? ['#d68a4a', '#ffca85', '#d68a4a']
      : [
          '#d77c45',
          '#f6ae65',
          '#fec17e',
          '#e0985d',
          '#e59a5c',
          '#f6b673',
          '#f8b974',
          '#e69857',
          '#dd9455',
          '#febc77',
          '#f6ae65',
          '#d77c45',
        ]
    for (let s = from; s <= to; s += 0.5) {
      const mid = foot ? pathX(s) : road(s, i)
      const a = foot ? 0 : Math.atan((road(s + 1, i) - road(s - 1, i)) * 0.5)
      const width = 1 / Math.cos(a)
      for (let k = 0; k < offsets.length; k++) {
        const x =
          mid +
          (offsets[k] +
            (k === 0 || k === offsets.length - 1 ? (rand() - 0.5) * 0.65 : Math.sin(s * 0.5) * 0.07)) *
            width
        const n = pos.length / 3,
          l = offsets.length
        pos.push(x, elevation(x, s) + (foot ? 0.079 : 0.067) + i * 0.009, -s)
        c.set(colors[k]).multiplyScalar(0.97 + rand() * 0.065)
        col.push(c.r, c.g, c.b)
        if (s > from && k) idx.push(n - l - 1, n - l, n, n - l - 1, n, n - 1)
      }
    }
    poly(ground, pos, col, idx)
  }
  ribbon(-44, sites[0].s + 2, 0)
  ribbon(fork, sites[1].s + 2, 1)
  ribbon(408, 446, 0, true)

  // Stacked, wind-scoured sandstone. Each formation has its own uneven outline.
  const mountains = group(scene)
  function mesa(x: number, s: number, w: number, h: number, depth: number, base = -52) {
    const rings = [
      [0, 1.47],
      [0.24, 1.24],
      [0.35, 0.95],
      [0.39, 0.93],
      [0.42, 0.82],
      [0.48, 0.73],
      [0.51, 0.72],
      [0.55, 0.68],
      [0.59, 0.62],
      [0.82, 0.6],
      [0.84, 0.55],
      [0.9, 0.53],
      [0.94, 0.52],
      [0.99, 0.48],
      [1, 0.43],
    ]
    const tones = [
      '#bc5235',
      '#ba5238',
      '#cc5a36',
      '#dd7242',
      '#b75037',
      '#e77c43',
      '#c75734',
      '#da6838',
      '#b74f34',
      '#c35431',
      '#ee8a4a',
      '#be5134',
      '#d9693e',
      '#de7542',
      '#f69c59',
    ]
    const n = 13,
      ph = rand() * 5,
      shape = Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * pi) / n + ph
        return [
          Math.cos(a) * (0.85 + rand() * 0.27),
          Math.sin(a) * (0.91 + rand() * 0.18),
          rand() * 0.045,
        ]
      })
    const p: number[] = [],
      col: number[] = [],
      idx: number[] = []
    const level = h - base
    const lum = 0.83 + rand() * 0.35
    for (let j = 0; j < rings.length; j++) {
      for (let k = 0; k < n; k++) {
        const [a, b, f] = shape[k],
          r = rings[j][1] + rand() * 0.026
        p.push(
          x + a * w * r,
          base + level * rings[j][0] + f * h + (rand() - 0.5) * 0.008 * h,
          -s + b * depth * r,
        )
        c.set(tones[j]).multiplyScalar(lum)
        col.push(c.r, c.g, c.b)
        const v = j * n + k,
          q = j * n + ((k + 1) % n)
        if (j) idx.push(v - n, v, q, q, q - n, v - n)
      }
    }
    for (let i = 1; i < n - 1; i++)
      idx.push(p.length / 3 - n, p.length / 3 - n + i + 1, p.length / 3 - n + i)
    poly(mountains, p, col, idx, true)
  }
  for (let j = 0; j < 55; j++) {
    const side = rand() < 0.5 ? -1 : 1,
      x = side * (182 + rand() * 180),
      s = rand() * 950 - 230
    mesa(x, s, 38 + rand() * 90, 15 + rand() * 107, 25 + rand() * 54)
  }
  for (let j = 0; j < 32; j++)
    mesa(
      rand() * 500 - 250,
      rand() < 0.5 ? -160 - rand() * 110 : 580 + rand() * 140,
      18 + rand() * 78,
      5 + rand() * 65,
      32 + rand() * 58,
    )
  const buttes = [
    [-86, 70, 27, 33, 22],
    [-70, 73, 11, 39, 13],
    [-66, 70, 7, 32, 7],
    [-55, 82, 6, 17, 8],
    [-34, 122, 22, 28, 17],
    [-24, 119, 7, 34, 11],
    [-18, 119, 5, 24, 6],
    [43, 60, 26, 27, 22],
    [28, 51, 10, 24, 8],
    [39, 43, 7, 14, 10],
    [-52, 178, 16, 36, 28],
    [66, 210, 22, 28, 15],
    [-97, 268, 23, 35, 18],
    [84, 311, 22, 49, 32],
    [-16, 356, 19, 32, 17],
    [1, 371, 7, 26, 10],
    [-134, 336, 23, 38, 13],
  ]
  for (const [x, s, w, h, d] of buttes) {
    mesa(x, s, w, h, d, elevation(x, s) - 5)
    obstacles.push({ x, s, radius: Math.max(w, d) * 1.26 })
  }
  // Bake nearby mesas into a single mesh. Culling small vegetation separately keeps phones responsive.
  const sections = new Map<number, T.Group>()
  function section(s: number) {
    const id = Math.floor(s / 35)
    if (!sections.has(id)) sections.set(id, group(scene))
    return sections.get(id)!
  }
  function tree(x: number, s: number, size: number) {
    const g = section(s),
      y = elevation(x, s) - 0.15,
      z = -s
    obstacles.push({ x, s, radius: 0.32 * size })
    const bark = '#67382a'
    cyl(g, bark, x, y + 1.23 * size, z, 0.205 * size, 2.65 * size, 7).rotation.z = rand() * 0.16
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4 + size,
        b = i === 5 ? 0 : 0.68 + rand() * 0.55
      const dx = x + Math.sin(a) * b * size,
        dz = z + Math.cos(a) * b * size,
        dy = y + (i === 5 ? 3.7 : 2 + rand()) * size
      if (i < 5) stick(g, bark, V(x, y + 0.88 * size, z), V(dx, dy, dz), 0.096 * size, 5)
      const u = size * (0.76 + rand() * 0.55)
      rock(g, pick(greens), dx, dy, dz, u * 1.3, u * 0.88, u).rotation.y = a
      rock(
        g,
        pick(['#879438', '#9a9e47', '#748832']),
        dx + 0.18,
        dy + u * 0.5,
        dz + 0.04,
        u * 0.85,
        u * 0.69,
        u * 0.85,
      )
    }
  }
  function bush(x: number, s: number, size: number) {
    const g = section(s),
      y = elevation(x, s),
      z = -s
    for (let i = 0; i < 4; i++) {
      const a = i * 2 + size
      rock(
        g,
        pick(['#989b4d', '#99a453', '#808947', '#738847', '#ccd468']),
        x + 0.5 * size * Math.sin(a),
        y + size * 0.26,
        z + size * 0.45 * Math.cos(a),
        size * 0.61,
        size * (0.44 + rand() * 0.46),
        size * 0.55,
      ).rotation.z = a
    }
  }
  function cactus(x: number, s: number, height: number) {
    const r = section(s),
      y = elevation(x, s)
    for (const sign of [-1, 1, 0]) {
      const a = sign * 0.58
      const w = sign === 0 ? 0.36 : 0.26
      const stem = rock(
        r,
        pick(['#76933f', '#5c8238', '#889646']),
        x + sign * height * 0.38,
        y + height * (sign ? 0.94 : 0.52),
        -s,
        w * height,
        0.65 * height,
        0.14 * height,
        true,
      )
      stem.rotation.z = -a
      stem.rotation.y = 0.46
      rock(
        r,
        '#ed4731',
        x + sign * 0.69 * height,
        y + (sign ? 1.44 : 1.11) * height,
        -s,
        0.064,
        0.094,
        0.064,
      )
    }
  }
  for (let i = 0; i < (small ? 900 : 1400); i++) {
    const x = rand() * 246 - 123,
      s = rand() * 541 - 46,
      d = nearRoad(x, s)
    if (d < 4.1 || pathDist(x, s) < 1.45 || pad(x, s) < 13 || (s < 12 && s > -10 && Math.abs(x) < 12))
      continue
    if (rand() < 0.125 && d > 6) tree(x, s, 0.55 + rand() * 0.89)
    else if (rand() < 0.16) cactus(x, s, 0.38 + rand() * 0.64)
    else if (rand() < 0.45) bush(x, s, 0.25 + rand() * 0.89)
    else {
      const w = 0.36 + rand() * Math.min(3, d * 0.24)
      rock(
        section(s),
        pick(sandy),
        x,
        elevation(x, s),
        -s,
        w,
        w * (0.45 + rand() * 0.58),
        w * 0.82,
      ).rotation.y = s
      if (w > 1) obstacles.push({ x, s, radius: w * 0.8 })
    }
  }
  for (let i = 0; i < 25; i++) {
    const a = i * 2.4,
      d = 12 + rand() * 14,
      x = -85 + d * Math.cos(a),
      s = 408 + d * Math.sin(a)
    if (nearRoad(x, s) > 5 && pathDist(x, s) > 3) tree(x, s, 0.95 + rand() * 0.88)
  }
  for (const [x, s, k] of [
    [-8, 5, 1.21],
    [12, 22, 1.32],
    [-22, 36, 1.04],
    [6.3, 8, 0.69],
    [-8, -8, 1.5],
    [81, 454, 1.12],
    [108, 469, 0.94],
  ])
    tree(x, s, k)
  for (const [x, s, k] of [
    [-4.7, 2, 0.7],
    [5.3, -2, 0.54],
    [-7, 8, 0.66],
    [6, 2, 0.8],
    [4.1, 11, 0.6],
  ])
    cactus(x, s, k)
  // Tufts of dry grass and fine aggregate along both shoulders.
  for (let j = -1; j < 13; j++) {
    const pos: number[] = [],
      col: number[] = [],
      idx: number[] = []
    for (let i = 0; i < (small ? 585 : 1020); i++) {
      const s = (j + rand()) * 40,
        branch = rand() < 0.5 ? 0 : 1
      const x = road(s, branch) + (rand() < 0.5 ? -1 : 1) * (2.8 + Math.pow(rand(), 1.65) * 36)
      if (nearRoad(x, s) < 3.28 || pathDist(x, s) < 0.98 || pad(x, s) < 9 || edge(x, s) < 0) continue
      const y = elevation(x, s) - 0.055,
        l = 0.1 + rand() ** 2 * 0.58
      const color = pick(['#ffce58', '#ffdc80', '#e9a339', '#ffae36', '#bbb243', '#d69836'])
      for (let k = 0; k < 7; k++) {
        const dx = rand() - 0.5,
          dz = rand() - 0.5,
          q = pos.length / 3,
          xx = x + dx * l,
          zz = -s + dz * l
        const a = k * 1.791,
          b = Math.sin(a) * l * 0.13,
          d = Math.cos(a) * l * 0.13
        pos.push(
          xx - b,
          y,
          zz - d,
          xx + b,
          y,
          zz + d,
          xx + dx * l * 0.92,
          y + l * (0.41 + rand() * 0.7),
          zz + dz * l * 0.92,
        )
        c.set(color)
        col.push(
          c.r * 0.44,
          c.g * 0.36,
          c.b * 0.35,
          c.r * 0.8,
          c.g * 0.68,
          c.b * 0.5,
          c.r * 1.3,
          c.g * 1.28,
          c.b,
        )
        idx.push(q, q + 1, q + 2)
      }
    }
    poly(section(j * 40), pos, col, idx, true)
    for (let k = 0; k < 140; k++) {
      const s = (j + rand()) * 40,
        x = road(s, rand() < 0.5 ? 0 : 1) + (rand() - 0.5) * 22,
        l = 0.025 + rand() ** 3 * (nearRoad(x, s) < 2.9 ? 0.085 : 0.4)
      rock(section(s), pick(sandy), x, elevation(x, s) + 0.054, -s, l * 1.4, l * 0.56, l).rotation.y = s
    }
  }
  function sign(x: number, s: number, words: string[]) {
    const r = section(s),
      y = elevation(x, s)
    box(r, '#673829', x, y + 1.08, -s, 0.16, 2.25, 0.16)
    words.forEach((str, j) => {
      box(r, '#663722', x, y + 1.87 - j * 0.49, -s + 0.07, 2.8, 0.49, 0.12, 0.035)
      label(r, str, x, y + 1.87 - j * 0.49, -s + 0.14, 2.61, 0.43, '#fff1c7', '#713c27')
    })
  }
  sign(4.65, 16, ['CEDAR   PASS'])
  sign(-3.95, 220, ['←  JUNIPER GROVE', 'SUNRISE RIM  →'])
  sign(-91, 415, ['OVERLOOK  ↖'])
  sign(99, 450, ['SUNRISE RIM'])
  sign(-91, 397, ['JUNIPER GROVE'])
  sign(lookout.x - 2, lookout.s, ['WEST  POINT'])
  for (const [id, g] of sections) {
    batch(g)
    g.userData.s = id * 35 + 17
  }
  return {
    obstacles,
    update(s: number) {
      for (const g of sections.values()) g.visible = Math.abs(g.userData.s - s) < (small ? 89 : 126)
    },
  }
}
