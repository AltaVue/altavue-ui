'use client'
// @comet/ui/theme — the one frosted highlight that slides to the active sidebar
// item (AO-2321).
//
// Usage: put <SidebarPill /> as the FIRST child of the menu container (the
// element that holds the menu links), and mark the current item with
// data-active="true". The sidebar keeps deciding which item is active from the
// current page, exactly as it does today; this component only follows that mark.
//
// What it handles:
// - Page load or refresh: drawn straight on the active item, no slide.
// - Clicking an item, the browser back button, any route change: slides
//   (it watches the data-active mark, so it does not care why it moved).
// - Collapse / expand, window resize, fonts finishing loading, a menu that
//   changes length: re-measured, and follows without the springy slide.
// - A scrolling menu: the pill lives inside the menu container, so it scrolls
//   with the items.
// - Headings inside the menu ("Inventory & Resources"): position is measured
//   from the menu container itself, so headings and gaps cannot throw it off.
// - Sidebars that are re-created on every page (Agile renders one per page):
//   the last position is remembered for the session, so the new pill starts
//   where the old one was and slides from there.
// - Reduced motion: never slides.
import { useEffect, useLayoutEffect, useRef } from 'react'

type Box = { x: number; y: number; w: number; h: number }

// Remembered across sidebars within one browser tab (a full page load clears it).
let lastBox: Box | null = null

// useLayoutEffect on the client (draw before paint), useEffect on the server.
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

function sameBox(a: Box | null, b: Box | null): boolean {
  return !!a && !!b && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5 && Math.abs(a.h - b.h) < 0.5
}

// The marked item. If a sidebar ever marks more than one (an address that starts
// with another item's address), the closest match — the longest link — wins.
function pickActive(menu: HTMLElement): HTMLElement | null {
  const marked = Array.from(menu.querySelectorAll<HTMLElement>('[data-active="true"]'))
  if (marked.length <= 1) return marked[0] ?? null
  return marked.reduce((best, el) => ((el.getAttribute('href') ?? '').length > (best.getAttribute('href') ?? '').length ? el : best))
}

export function SidebarPill({ activeKey }: { /** Optional: the current path. A change re-checks the active item. */ activeKey?: string | null }) {
  const pillRef = useRef<HTMLSpanElement>(null)
  const recheck = useRef<(() => void) | null>(null)

  useIsoLayoutEffect(() => {
    const pill = pillRef.current
    const menu = pill?.parentElement
    if (!pill || !menu) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let activeEl: HTMLElement | null = null
    let current: Box | null = null
    let placed = false
    let frame = 0

    function measure(el: HTMLElement | null): Box | null {
      if (!el || !menu || !el.isConnected || el.getClientRects().length === 0) return null
      const m = menu.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      return {
        x: r.left - m.left + menu.scrollLeft - menu.clientLeft,
        y: r.top - m.top + menu.scrollTop - menu.clientTop,
        w: r.width,
        h: r.height,
      }
    }

    function draw(box: Box | null, animate: boolean) {
      if (!pill) return
      if (!box) {
        pill.style.opacity = '0'
        current = null
        return
      }
      pill.dataset.animate = animate && !reduceMotion.matches ? 'true' : 'false'
      pill.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`
      pill.style.width = `${box.w}px`
      pill.style.height = `${box.h}px`
      pill.style.opacity = '1'
      current = box
      lastBox = box
    }

    const sizeWatch = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => schedule(false)) : null

    function update(fromActiveChange: boolean) {
      const el = pickActive(menu!)
      const moved = el !== activeEl
      if (moved) {
        if (activeEl && sizeWatch) sizeWatch.unobserve(activeEl)
        if (el && sizeWatch) sizeWatch.observe(el)
        activeEl = el
      }
      const box = measure(el)

      if (!placed) {
        if (!box) return
        placed = true
        // A sidebar re-created by a page change starts where the last one was.
        if (lastBox && !sameBox(lastBox, box) && !reduceMotion.matches) {
          draw(lastBox, false)
          void pill!.getBoundingClientRect() // commit the start position
          draw(box, true)
        } else {
          draw(box, false)
        }
        return
      }
      if (sameBox(current, box)) return
      // Slide only when the active item itself changed; follow layout changes
      // (collapse, resize, fonts) directly so the pill never lags behind them.
      draw(box, fromActiveChange && moved && current !== null)
    }

    function schedule(fromActiveChange: boolean) {
      if (fromActiveChange) {
        cancelAnimationFrame(frame)
        update(true)
        return
      }
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => update(false))
    }

    recheck.current = () => schedule(true)
    update(false)

    const markWatch = new MutationObserver(() => schedule(true))
    markWatch.observe(menu, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-active'] })
    sizeWatch?.observe(menu)
    const onResize = () => schedule(false)
    window.addEventListener('resize', onResize)
    // The sidebar width animates on collapse / expand; land exactly when it ends.
    const sidebar = menu.closest('.comet-sidebar')
    const onTransitionEnd = (e: Event) => { if (e.target === sidebar) schedule(false) }
    sidebar?.addEventListener('transitionend', onTransitionEnd)
    let alive = true
    document.fonts?.ready.then(() => { if (alive) schedule(false) }).catch(() => {})

    return () => {
      alive = false
      cancelAnimationFrame(frame)
      markWatch.disconnect()
      sizeWatch?.disconnect()
      window.removeEventListener('resize', onResize)
      sidebar?.removeEventListener('transitionend', onTransitionEnd)
      recheck.current = null
    }
  }, [])

  // A new page (including the back button) re-checks the active item.
  useIsoLayoutEffect(() => { recheck.current?.() }, [activeKey])

  return <span ref={pillRef} className="av-sb-pill" aria-hidden="true" data-animate="false" />
}
