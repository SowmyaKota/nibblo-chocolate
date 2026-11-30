import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { S } from './components/Scene3D'

gsap.registerPlugin(ScrollTrigger)

export function initAnimations(root: HTMLElement) {
  const ctx = gsap.context(() => {
    const $ = gsap.utils.toArray as <T extends Element>(s: string) => T[]
    const cleanups: (() => void)[] = []
    const on = <K extends keyof WindowEventMap>(t: Window | HTMLElement, e: string, f: (ev: any) => void) => {
      t.addEventListener(e, f); cleanups.push(() => t.removeEventListener(e, f))
    }

    // 1. Loader: counter, then a circular clip-path wipe reveals the hero
    const c = { v: 0 }, countEl = document.getElementById('count')!
    gsap.timeline()
      .to(c, { v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: () => { countEl.textContent = String(Math.round(c.v)) } })
      .to('.loader', { clipPath: 'circle(0% at 50% 50%)', duration: 1, ease: 'power4.inOut' })
      .from(S, { intro: 0, duration: 2, ease: 'power3.out' }, '-=0.6')
      .from('.hero .char', { yPercent: 110, scale: 0.9, stagger: 0.06, duration: 1.1, ease: 'power4.out' }, '-=1.6')
      .from('.hero [data-in]', { y: 30, opacity: 0, stagger: 0.12, duration: 0.8 }, '-=0.8')
    gsap.to('.badge-rot', { rotation: 360, duration: 18, repeat: -1, ease: 'none' })

    // 2. Background + text colour per section, chapter rail highlight
    const dots = $<HTMLElement>('.rail li')
    $<HTMLElement>('[data-chapter]').forEach((sec, i) => {
      const go = () => {
        gsap.to(document.body, { backgroundColor: sec.dataset.bg, color: sec.dataset.fg, duration: 0.7 })
        dots.forEach((d, j) => d.classList.toggle('active', i === j))
      }
      ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onEnter: go, onEnterBack: go })
    })

    // 3. Scroll poses the 3D scene. Each section lists the pose it wants; the scene eases through them.
    //    Computed from section positions every frame, so two poses can never fight each other.
    type Pose = Partial<Record<'x' | 'y' | 'ym' | 'rx' | 'ry' | 'rz' | 's' | 'bites' | 'helix' | 'rain' | 'bvis', number>>
    const base: Record<string, number> = { x: 0, y: -0.72, ym: 0.76, rx: 0, ry: 0, rz: 0, s: 0.8, bites: 0, helix: 0, rain: 0, bvis: 0.7 }
    const POSES: [string, Pose][] = [
      ['#story',       { x: 1, y: 0, ym: -0.3, s: 1, ry: 0.6, rz: -0.35, bites: 0.2 }],
      ['#showcase',    { x: 0, ry: 0, rz: 0, s: 1.3, bites: 0.5 }],
      ['#ingredients', { y: 0.7, s: 0.55, bites: 1, helix: 1, bvis: 1 }],
      ['#why',         { y: 0, s: 0.001, helix: 0, bvis: 0 }],
      ['#lifestyle',   { s: 0.001, bvis: 0 }],                                   // pack hidden: no overlap with cards
      ['#cta',         { x: 1, y: 0, ym: 1, ry: -0.25, s: 1.1, bites: 0.3, rain: 1, bvis: 1 }], // pack right of the text (top on mobile)
    ]
    const els = POSES.map(([id]) => root.querySelector<HTMLElement>(id)!)
    const ease = gsap.parseEase('power2.inOut')
    const poseTick = (_t: number, dt: number) => {
      const vh = window.innerHeight, goal = { ...base }
      POSES.forEach(([, pose], i) => {
        const p = gsap.utils.clamp(0, 1, (vh * 0.8 - els[i].getBoundingClientRect().top) / (vh * 0.65))
        if (p <= 0) return
        const e = ease(p)
        for (const k in pose) goal[k] += ((pose as Record<string, number>)[k] - goal[k]) * e
      })
      const a = 1 - Math.exp((-dt / 1000) * 6)
      for (const k in goal) (S as Record<string, number>)[k] += (goal[k] - (S as Record<string, number>)[k]) * a
    }
    gsap.ticker.add(poseTick); cleanups.push(() => gsap.ticker.remove(poseTick))

    // 4. Letter-by-letter headings (hero is handled by the loader timeline)
    $<HTMLElement>('section:not(.hero) .split').forEach((el) =>
      gsap.from(el.querySelectorAll('.char'), { yPercent: 115, stagger: 0.03, duration: 0.9, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 88%' } }))

    // 5. Story: words light up, giant lines slide in opposite directions
    gsap.fromTo('.story-text .w', { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.story-text', start: 'top 80%', end: 'bottom 55%', scrub: true } })
    gsap.fromTo('.l1', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '#story', start: 'top bottom', end: 'bottom top', scrub: true } })
    gsap.fromTo('.l2', { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '#story', start: 'top bottom', end: 'bottom top', scrub: true } })

    // 6. Showcase: labels pop in (the pack can also be spun by dragging)
    const show = root.querySelector<HTMLElement>('#showcase')!
    let down = false, lx = 0, v = 0
    on(show, 'pointerdown', (e) => { down = true; lx = e.clientX })
    on(window, 'pointermove', (e) => { S.mx = e.clientX / innerWidth * 2 - 1; S.my = e.clientY / innerHeight * 2 - 1; if (down) { v = (e.clientX - lx) * 0.012; lx = e.clientX; S.drag += v } })
    on(window, 'pointerup', () => { down = false })
    const tick = () => {
      if (down) return
      S.drag += v; v *= 0.95
      if (Math.abs(v) < 0.001) S.drag += (Math.round(S.drag / (Math.PI * 2)) * Math.PI * 2 - S.drag) * 0.02 // ease back to front
    }
    gsap.ticker.add(tick); cleanups.push(() => gsap.ticker.remove(tick))
    gsap.from('.hot', { opacity: 0, scale: 0.6, stagger: 0.25, ease: 'back.out(2)', scrollTrigger: { trigger: '#showcase', start: 'top 40%' } })

    // 7. Ingredients: pinned stage; each scroll step swaps the word and spins the pack
    const items = $<HTMLElement>('.ing-item')
    gsap.set(items, { opacity: 0, yPercent: 40 }); gsap.set(items[0], { opacity: 1, yPercent: 0 })
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#ingredients', pin: true, scrub: 1, end: '+=400%' } })
    items.forEach((it, i) => {
      if (!i) return
      tl.to(items[i - 1], { opacity: 0, yPercent: -40, duration: 1 })
        .to(S, { spin: i * Math.PI * 0.5, duration: 1.4, ease: 'power2.inOut' }, '<')
        .fromTo(it, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 1 }, '<0.3')
        .to({}, { duration: 0.6 })
    })

    // 8. Why: counters + bento tiles that tilt in 3D under the cursor
    $<HTMLElement>('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count!), o = { v: 0 }
      gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%' }, onUpdate: () => { el.textContent = end % 1 ? o.v.toFixed(1) : String(Math.round(o.v)) } })
    })
    gsap.from('.tile', { scale: 0.7, opacity: 0, y: 60, stagger: 0.08, duration: 0.9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.bento', start: 'top 80%' } })
    $<HTMLElement>('.tile').forEach((t) => {
      t.addEventListener('mousemove', (e) => {
        const r = t.getBoundingClientRect()
        gsap.to(t, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 14, rotateX: -((e.clientY - r.top) / r.height - 0.5) * 14, duration: 0.4, transformPerspective: 700 })
      })
      t.addEventListener('mouseleave', () => gsap.to(t, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1,0.5)' }))
    })

    // 9. Lifestyle: cards pin and stack, each shrinking as the next slides over
    const cards = $<HTMLElement>('.stack-card')
    cards.forEach((card, i) => {
      ScrollTrigger.create({ trigger: card, start: `top ${14 + i * 2}%`, endTrigger: '.stack', end: 'bottom bottom', pin: true, pinSpacing: false })
      if (cards[i + 1]) gsap.to(card, { scale: 0.92, filter: 'brightness(0.55)', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 90%', end: 'top 16%', scrub: true } })
    })

    // 10. Magnetic buttons + cursor
    $<HTMLElement>('[data-magnet]').forEach((b) => {
      b.addEventListener('mousemove', (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.3 }) })
      b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,0.4)' }))
    })
    const cx = gsap.quickTo('.cursor', 'x', { duration: 0.35 }), cy = gsap.quickTo('.cursor', 'y', { duration: 0.35 })
    on(window, 'mousemove', (e) => { cx(e.clientX); cy(e.clientY) })
    return () => cleanups.forEach((f) => f())
  }, root)
  return () => ctx.revert()
}
