// The Cronx Design Framework's motion helpers (DESIGN_LANGUAGE.md 10.2). Plain DOM, no dependencies.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Lets .rise-in and .draw-in play, once for each screen in a browser session. */
export function enter(root = document.documentElement, key = location.pathname) {
  const seen = `cronx-enter:${key}`
  try {
    if (sessionStorage.getItem(seen)) return false
    sessionStorage.setItem(seen, '1')
  } catch { return false }
  root.setAttribute('data-enter', '')
  setTimeout(() => root.removeAttribute('data-enter'), 2000)
  return true
}

/**
 * Rolls the number in an element to a new value, keeping its currency sign, commas and decimals.
 * Screen readers should hear the value from a label or live region, not from each step.
 */
export function roll(el, text, ms = 500) {
  const number = /-?\d[\d,]*(?:\.\d+)?/
  const [a, b] = [el.textContent, text].map((s) => s.match(number)?.[0])
  const run = el.cronxRoll = (el.cronxRoll ?? 0) + 1
  if (!a || !b || a === b || still() || document.hidden) { el.textContent = text; return }
  const [from, to] = [a, b].map((s) => Number(s.replaceAll(',', '')))
  const digits = b.split('.')[1]?.length ?? 0
  const format = new Intl.NumberFormat('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: b.includes(',') || Math.abs(to) < 1000 })
  const start = performance.now()
  const step = (now) => {
    if (el.cronxRoll !== run) return
    const p = Math.min(1, Math.max(0, (now - start) / ms))
    el.textContent = p === 1 ? text : text.replace(number, () => format.format(from + (to - from) * (1 - (1 - p) ** 3)))
    if (p < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

/**
 * Runs a daisyUI Countdown to a time, in elements marked data-unit="h", "m" and "s". Resolves at zero.
 * It reads the clock each time, so a sleeping tab catches up. Returns early if the element leaves the page.
 */
export function countdown(el, end) {
  const until = new Date(end).getTime()
  return new Promise((resolve) => {
    const tick = () => {
      if (!el.isConnected) return resolve(false)
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1000))
      const parts = { h: Math.floor(left / 3600), m: Math.floor(left / 60) % 60, s: left % 60 }
      for (const unit of el.querySelectorAll('[data-unit]')) {
        const n = parts[unit.dataset.unit]
        unit.style.setProperty('--value', n)
        unit.textContent = n
      }
      left ? setTimeout(tick, 1000 - ((Date.now() - until) % 1000 + 1000) % 1000) : resolve(true)
    }
    tick()
  })
}

/** A short burst of sparks around an element, for a rare achievement. Not for everyday actions. */
export function celebrate(el, count = 14) {
  if (still()) return
  const box = el.getBoundingClientRect()
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span')
    dot.setAttribute('aria-hidden', 'true')
    dot.style.cssText = `position:fixed;z-index:60;pointer-events:none;width:8px;height:8px;border-radius:50%;left:${box.left + box.width / 2 - 4}px;top:${box.top + box.height / 2 - 4}px;background:var(--cronx-${i % 2 ? 'spark' : 'ember'}-5)`
    document.body.append(dot)
    const angle = (i / count) * 2 * Math.PI, far = 60 + (i % 3) * 24
    dot.animate(
      [{ transform: 'scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far}px) scale(0.3)`, opacity: 0 }],
      { duration: 800, easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)' },
    ).finished.finally(() => dot.remove())
  }
}
