// Colour maths for the contrast checks. Accepts #rgb, #rrggbb, #rrggbbaa and oklch().
export function parse(v) {
  const hex = v.match(/^#([0-9a-f]{3,8})$/i)?.[1]
  if (hex) {
    const h = hex.length < 6 ? [...hex].map((c) => c + c).join('') : hex
    const n = [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2) || 'ff', 16) / 255)
    return { rgb: n.slice(0, 3), a: n[3] }
  }
  const ok = v.match(/^oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)$/)
  if (!ok) throw new Error(`Unsupported colour: ${v}`)
  const [L, C, H] = [ok[1] / 100, +ok[2], (ok[3] * Math.PI) / 180]
  const [a, b] = [C * Math.cos(H), C * Math.sin(H)]
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  const enc = (x) => Math.min(1, Math.max(0, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055))
  return { rgb: lin.map(enc), a: 1 }
}
const lum = (rgb) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(fg, bg) {
  const f = parse(fg), b = parse(bg)
  const mixed = f.rgb.map((c, i) => c * f.a + b.rgb[i] * (1 - f.a))
  const [hi, lo] = [lum(mixed), lum(b.rgb)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
