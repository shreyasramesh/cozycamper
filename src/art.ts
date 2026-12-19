import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const pi = Math.PI
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const group = (root: T.Object3D, x = 0, y = 0, z = 0) => {
  const g = new T.Group()
  root.add(g)
  g.position.set(x, y, z)
  return g
}
type Paint = string | T.Material
const flat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })
const matte = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
const paints = new Map<string, T.Material>()
export function paint(c: Paint) {
  if (typeof c !== 'string') return c
  if (!paints.has(c)) paints.set(c, new T.MeshLambertMaterial({ color: c }))
  return paints.get(c)!
}
const cube = new T.BoxGeometry()
const boulder = new T.DodecahedronGeometry(1)
const smoothRock = new T.IcosahedronGeometry(1, 1)
const tubes = new Map<number, T.CylinderGeometry>()
export function add(root: T.Object3D, geo: T.BufferGeometry, c: Paint, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, paint(c))
  root.add(m)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
export function box(
  r: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  l: number,
  b = 0,
) {
  const m = add(r, b ? new RoundedBoxGeometry(w, h, l, 1, b) : cube, c, x, y, z)
  if (!b) m.scale.set(w, h, l)
  return m
}
export function cyl(
  r: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  rad: number,
  h: number,
  n = 12,
  axis: 'x' | 'y' | 'z' = 'y',
) {
  if (!tubes.has(n)) tubes.set(n, new T.CylinderGeometry(1, 1, 1, n))
  const m = add(r, tubes.get(n)!, c, x, y, z)
  m.scale.set(rad, h, rad)
  if (axis === 'x') m.rotation.z = pi / 2
  if (axis === 'z') m.rotation.x = pi / 2
  return m
}
export function rock(
  r: T.Object3D,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  l: number,
  detail = false,
) {
  const m = add(r, detail ? smoothRock : boulder, c, x, y, z)
  m.scale.set(w, h, l)
  return m
}
export function stick(r: T.Object3D, c: Paint, a: T.Vector3, b: T.Vector3, rad: number, n = 7) {
  const mid = a.clone().lerp(b, 0.5),
    m = cyl(r, c, mid.x, mid.y, mid.z, rad, a.distanceTo(b), n)
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  return m
}
export function label(
  r: T.Object3D,
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  color: string,
  bg: string,
  sz = 78,
) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 120
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 512, 120)
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.font = '900 ' + sz + 'px sans-serif'
  ctx.fillText(text, 256, 87, 475)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mesh = add(r, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }), x, y, z)
  mesh.castShadow = false
  return mesh
}
// Combine small, single-colour shapes into one vertex-coloured draw call per cluster.
export function batch(r: T.Group, shadows = true, faceted = false) {
  const pos: number[] = [],
    col: number[] = [],
    norm: number[] = [],
    idx: number[] = []
  const v = V(),
    n = V(),
    nm = new T.Matrix3()
  for (const obj of [...r.children]) {
    if (
      !(obj instanceof T.Mesh) ||
      !obj.material.isMeshLambertMaterial ||
      obj.material.map ||
      obj.material.vertexColors ||
      obj.material.emissive.getHex()
    )
      continue
    obj.updateMatrix()
    nm.getNormalMatrix(obj.matrix)
    const g = obj.geometry,
      p = g.attributes.position,
      ns = g.attributes.normal,
      c = obj.material.color,
      k = pos.length / 3
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(obj.matrix)
      pos.push(v.x, v.y, v.z)
      col.push(c.r, c.g, c.b)
      n.fromBufferAttribute(ns, i).applyNormalMatrix(nm)
      norm.push(n.x, n.y, n.z)
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + k)
    else for (let i = 0; i < p.count; i++) idx.push(k + i)
    r.remove(obj)
  }
  if (!pos.length) return
  const mesh = poly(r, pos, col, idx, faceted)
  mesh.geometry.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
  mesh.castShadow = shadows
  return mesh
}
export function poly(r: T.Object3D, p: number[], colors: number[], indices: number[], faceted = false) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const m = add(r, g, faceted ? flat : matte)
  m.castShadow = false
  return m
}
export function shadow(
  r: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  l: number,
  opacity = 0.52,
) {
  const cn = document.createElement('canvas')
  cn.width = cn.height = 64
  const ctx = cn.getContext('2d')!,
    g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, '#301521')
  g.addColorStop(0.6, '#39192aaa')
  g.addColorStop(1, '#532b3700')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  const map = new T.CanvasTexture(cn)
  map.colorSpace = T.SRGBColorSpace
  const m = add(
    r,
    new T.PlaneGeometry(w, l),
    new T.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false }),
    x,
    y,
    z,
  )
  m.rotation.x = -pi / 2
  m.castShadow = false
  return m
}
