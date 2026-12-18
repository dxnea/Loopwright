// SPDX-License-Identifier: MIT
// Original isometric artwork. Local coordinates are relative to the base anchor.
// No document-level resources: fragments can be repeated or nested in any SVG.
const ink = '#344859', edge = '#718696', light = '#fbfdff'
const steel = '#9bafbd', shade = '#c9d6df', orange = '#ff832c', rust = '#cf5517'
const cos30 = Math.sqrt(3) / 2
const group = (transform, body) => `<g transform="${transform}">${body}</g>`
const at = (x, y, body) => group(`translate(${x} ${y})`, body)
const path = (d, fill = 'none', stroke = ink, width = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const rect = (x, y, w, h, fill, r = 0, stroke = 'none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
const oval = (x, y, rx, ry, fill, stroke = 'none') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}"/>`
const dot = (x, y, r, color, stroke) => oval(x, y, r, r, color, stroke)
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')

// Draw in face coordinates: u runs along +X on the front and -Y on the side.
// Local v runs down (-Z). The top plane uses +X and +Y.
const front = body => group(`matrix(${cos30} .5 0 1 0 0)`, body)
const side = body => group(`matrix(${cos30} -.5 0 1 0 0)`, body)
const top = body => group(`matrix(${cos30} .5 ${-cos30} .5 0 0)`, body)

function boiler() {
  const fittings = repeat(5, i => at(8 + i * 10, 0,
    rect(-3, 0, 6, 8, steel, 1, ink) +
    rect(-3.6, 1.8, 7.2, 3.2, i === 2 ? orange : shade, .5, ink) +
    path('M-1 5.5v2', 'none', light)))
  const controls = rect(6, 38, 46, 13, shade, 3, edge) +
    rect(7, 38.8, 44, 11, light, 2.5) +
    rect(14, 40, 30, 8.5, ink, 2) +
    dot(18.5, 44.2, 2.2, orange) + dot(39.2, 44.2, 2.1, steel) +
    path('M17 44.2h3m8 1.5v-3m3 3v-4m3 4v-2', 'none', light, 1.1) +
    dot(24, 44, 1.4, '#73e3d3')
  return at(0, -43,
    at(-41 * cos30, 7, front(fittings)) +
    at(-14 * cos30, -62, top(
      rect(0, 0, 58, 30, '#e3edf3', 1, ink) +
      dot(29, 13, 10, steel, edge) +
      repeat(2, i => dot(9 + i * 40, 14, 5, shade, edge)))) +
    at(14 * cos30, -18, side(
      rect(0, 0, 30, 55, shade, 1, ink) +
      rect(22, 1, 7, 53, steel, .6) +
      path('M5 1v53M21 1v53', 'none', edge, .8) +
      repeat(6, i => rect(9, 7 + i * 2.8, 10, 1.4, edge, .7)) +
      dot(14, 48, 1.3, edge))) +
    at(-44 * cos30, -47, front(
      rect(0, 0, 58, 55, light, 1.4, ink) +
      path('M1 1h56v4H1z', '#eaf2f7', 'none') +
      path('M2 36h54M54 6v27', 'none', shade, .9) +
      rect(5, 7, 9, 2.5, orange, 1) +
      repeat(3, i => rect(6, 12 + i * 2.2, 7, .9, steel, .4)) + controls)) +
    at(2, -41, path('M-9 0v-7h18v7a9 5.2 0 0 1-18 0Z', shade) +
      oval(0, -7, 9, 5.2, light, ink) + oval(0, -7, 5.8, 3.2, ink)))
}

// A vertical drum. Both rims are projections of horizontal circles.
function drum(r, height, body, cap, stroke = ink) {
  const b = r / Math.sqrt(3)
  return path(`M${-r} 0v${height}a${r} ${b} 0 0 0 ${2*r} 0v${-height}Z`, body, stroke) +
    oval(0, 0, r, b, cap, stroke)
}

function tank() {
  const rim = (y, color, width) =>
    path(`M-31 ${y}a31 17.9 0 0 0 62 0`, 'none', color, width)
  return at(-2, -88,
    at(-23, 55, drum(4, 17, steel, shade)) +
    at(23, 55, drum(4, 17, steel, shade)) +
    at(0, 70, drum(4, 14, steel, shade)) +
    drum(31, 64, '#edf3f7', light) +
    path('M11 17Q26 14 30.5 3V64Q29 76 11 80Z', shade, 'none') +
    path('M24 11Q29 8 30.5 3V64Q30 71 24 75Z', steel, 'none') +
    path('M-23 13L-16 16V78L-23 75Z', light, 'none') +
    rim(7, edge, .9) + rim(10, orange, 3) + rim(57, edge, 1) +
    oval(0, 0, 23, 13.3, '#e6edf2', shade) +
    oval(0, 0, 14, 8, shade, edge) + drum(8, 1, steel, light) +
    at(0, -5, drum(6, 5, steel, light) + oval(0, 0, 3.5, 2, ink)) +
    at(-21, 33, group('skewY(17)', rect(0, 0, 15, 19, light, 1.5, edge) +
      rect(2, 3, 11, 3, orange, .7) +
      repeat(3, i => rect(2, 9 + i * 2.5, 10 - i * 2, 1, edge)))) +
    at(23, 33, side(rect(0, 0, 11, 10, steel, 1, ink) +
      rect(3, -.8, 3, 11.6, shade, .6, ink))) +
    at(32.5, 32.5, front(dot(0, 0, 5.2, shade, ink) + dot(0, 0, 3.4, ink))))
}

function manifold() {
  const meter = rect(-4, -12, 8, 8, ink, 1) +
    rect(-3, -23, 6, 12, '#cef1f6', 1.6, edge) +
    rect(-1.9, -22, 1, 10, light) +
    repeat(3, i => rect(.4, -21 + 3*i, 2, .8, edge)) +
    rect(-2.5, -17, 5, 2.4, orange, .7) +
    rect(-4, -12, 8, 2.6, rust, .8)
  const knob = rect(-5, -18, 10, 14, light, 2, ink) +
    repeat(3, i => rect(-3 + i * 2.5, -16, 1.2, 8, steel, .5)) +
    rect(-5, -8, 10, 2.6, '#4186a4')
  const rail = red => front(
    repeat(4, i => at(13 + i * 14, 0,
      (red ? meter : knob) +
      rect(-3.6, 4, 7.2, 9.5, steel, 1, ink) +
      rect(-4.7, 6, 9.4, 4, shade, .5, ink) +
      path('M-3 11h6m-6 1.4h6', 'none', light, .8))) +
    at(69, 0, rect(-4, -16, 8, 26, steel, 1, ink) +
      rect(-6, -15, 12, 10, shade, 2, ink) +
      rect(-3, -19, 6, 4, orange, 1, ink) +
      rect(-10, 9, 12, 3, red ? orange : '#4186a4', 1, ink)) +
    rect(0, -6.5, 77, 13, steel, 2, ink) +
    rect(1, -5.7, 75, 6, '#e3ecf2', 1) +
    rect(2, -4.7, 73, 2, light, 1) +
    repeat(2, i => rect(3 + 56*i, -7, 5, 14, shade, 1, edge)) +
    dot(10, .5, 2, red ? orange : '#4186a4')
  ) + at(77 * cos30, 38.5, side(dot(0, 0, 7, shade, ink) + dot(0, 0, 4.7, ink) +
    dot(1, 1, 3, edge)))
  const bracket = rect(-3, 0, 6, 66, shade, 1, edge) +
    dot(0, 3, 1.4, ink) + dot(0, 62, 1.4, ink) +
    path('M-2 23v12h4', 'none', edge)
  return at(-34, -92,
    front(at(8, -17, bracket) + at(66, -17, bracket)) +
    rail(false) + at(-5, 42, rail(true)))
}

function pump() {
  const flange = at(0, 0, drum(15, 4, steel, light) +
    oval(0, 0, 10, 5.77, ink) + oval(0, 1, 7, 4, edge))
  const shaft = at(10, -95, drum(9, 79, steel, shade) +
    rect(-6, 4, 3, 74, light, 1) + flange +
    at(0, 8, drum(12, 5, shade, light)) +
    at(0, 68, drum(12, 5, shade, light)) +
    at(0, 78, drum(15, 4, steel, shade)))
  const face = front(
    dot(0, 0, 31, orange, ink) + dot(0, 0, 27, rust, ink) +
    dot(0, 0, 23, ink) + dot(0, 0, 20, '#233545', edge) +
    repeat(4, i => group(`rotate(${i * 90 + 45})`,
      dot(0, -25, 2.3, shade, ink) + path('M-1.3-25h2.6', 'none', edge))) +
    path('M-14-4a14.6 14.6 0 0 1 28 0', 'none', edge, 2.4) +
    path('M-14-4a14.6 14.6 0 0 1 16-10.5', 'none', orange, 2.4) +
    dot(0, 0, 9, steel, ink) + dot(0, 0, 7.6, light) +
    path('M-3 3l6-6', 'none', ink, 2.6) +
    repeat(3, i => dot(-5 + 5*i, 14, 1.45, i < 2 ? '#7ee8c5' : edge)))
  return at(0, 2, shaft + at(10, -58, front(dot(0, 0, 30, ink) + dot(0, 0, 28, steel))) +
    at(19, -71, side(rect(0, 0, 18, 29, shade, 2, ink) +
      rect(12, 2, 4, 25, steel, 1) + rect(3, 4, 6, 4, orange, 1))) +
    repeat(6, i => at(7 - i * 3, -56 + i * 1.73, front(
      dot(0, 0, 30.5, i % 2 ? '#556a7b' : ink, ink)))) +
    at(-11, -45.6, face))
}

const drawings = new Map(Object.entries({ boiler, tank, manifold, pump }))

/** Return a self-contained SVG fragment in the local [-48,48] × [-110,0] box. */
export function equipment(kind) {
  const draw = drawings.get(kind)
  if (!draw) return ''
  return `<g stroke="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1">${draw()}</g>`
}
