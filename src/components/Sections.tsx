import Split from './Split'
import { ING, CHAPTERS } from '../data'

const words = (t: string) => t.split(' ').map((w, i) => <span className="w" key={i}>{w} </span>)
const INK = '#1a0c07', MILK = '#fff1dc'

export const Loader = () => (
  <div className="loader"><div className="count"><span id="count">0</span>%</div><p>Melting the chocolate</p></div>
)
export const Cursor = () => <div className="cursor"><span /></div>

export const Nav = () => (
  <>
    <nav className="nav"><a href="#hero" className="logo">NIBBLŌ</a><a href="#cta" className="btn sm" data-magnet>Shop now</a></nav>
    <ul className="rail">{CHAPTERS.map((c) => <li key={c}><i /><span>{c}</span></li>)}</ul>
  </>
)

export const Hero = () => (
  <section id="hero" className="sec hero" data-bg={INK} data-fg={MILK} data-chapter>
    <h1 className="wordmark under" aria-label="NIBBLŌ"><Split text="NIBBLŌ" /></h1>
    <div className="hero-foot over">
      <p className="tag" data-in>Crunch you can feel.<br />Chocolate you won't forget.</p>
      <div className="row" data-in>
        <a href="#cta" className="btn" data-magnet>Shop now</a>
        <a href="#story" className="btn ghost" data-magnet>Discover NIBBLŌ</a>
      </div>
    </div>
    <svg className="badge-rot over" viewBox="0 0 200 200" data-in aria-hidden>
      <defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
      <text><textPath href="#circ">Baked not fried • High fibre • No maida • </textPath></text>
    </svg>
  </section>
)

export const Story = () => (
  <section id="story" className="sec story" data-bg={MILK} data-fg={INK} data-chapter>
    <div className="story-lines under"><div className="line l1">Baked, not fried. Baked, not fried.</div><div className="line l2">No maida. Ever. No maida. Ever.</div></div>
    <div className="over story-copy">
      <h2><Split text="A snack that keeps its promises." /></h2>
      <p className="story-text">{words('We asked why the tasty snack always loses to the sensible one. NIBBLŌ is the answer: ancient millets, baked until crisp, with no maida in sight, then wrapped in rich dark chocolate. Wholesome enough to feel good about, irresistible enough to finish the bag.')}</p>
    </div>
  </section>
)

export const Showcase = () => (
  <section id="showcase" className="sec showcase" data-bg="#ffb347" data-fg={INK} data-chapter>
    <h2 className="over show-title"><Split text="Pick it up." /></h2>
    <span className="hot over h1"><b />Crunchy millet core</span>
    <span className="hot over h2"><b />Real dark chocolate</span>
    <span className="hot over h3"><b />Baked, never fried</span>
  </section>
)

export const Ingredients = () => (
  <section id="ingredients" className="sec ingredients pinned" data-bg="#0f0704" data-fg={MILK} data-chapter>
    <h2 className="ing-title"><Split text="What's inside" /></h2>
    <div className="ing-stage">
      {ING.map((x) => (
        <div className="ing-item" key={x.name}><h3>{x.name}</h3><p>{x.desc}</p></div>
      ))}
    </div>
  </section>
)

const TILES: [string, string, string, string?, string?][] = [
  ['t-fibre', 'High fibre', 'Millets keep you full between meals.', '2.8', 'g fibre'],
  ['t-maida', 'No maida', 'Whole millets, no refined flour.'],
  ['t-choc', 'Rich chocolate', 'Real dark chocolate and cocoa.'],
  ['t-baked', 'Baked, not fried', 'All the crunch, none of the frying.'],
  ['t-kcal', 'Energy per 30 g', '', '146', 'kcal'],
  ['t-prot', 'Protein', '', '3.2', 'g'],
  ['t-fat', 'Total fat', '', '6.4', 'g'],
]
export const Why = () => (
  <section id="why" className="sec why" data-bg={MILK} data-fg={INK} data-chapter>
    <div className="why-wrap">
      <h2><Split text="Why NIBBLŌ" /></h2>
      <div className="bento">
        {TILES.map(([c, t, d, n, u]) => (
          <article className={`tile ${c}`} key={c}>
            <h3>{t}</h3>{d && <p>{d}</p>}
            {n && <div className="big"><b data-count={n}>0</b><span>{u}</span></div>}
          </article>
        ))}
      </div>
    </div>
  </section>
)

const MOMENTS = [
  ['11 am', 'Desk break', 'One handful between meetings. Back to the spreadsheet in a minute.', '#e4572e'],
  ['4 pm', 'Study fuel', 'The crunch that gets you through the last chapter.', '#ffb347'],
  ['Weekend', 'Road trip', 'Zip the bag, drop it in the glovebox, share it at the next stop.', '#8a3b2a'],
  ['9 pm', 'Movie night', 'Better than popcorn, and just as easy to pass around.', '#3a1a0e'],
]
// small chocolate balls for the right side of each card: [left %, top %, size px, delay s]
const BALLS: [number, number, number, number][] = [[10, 12, 54, 0], [48, 6, 34, 0.6], [75, 22, 64, 1.2], [25, 45, 40, 0.3], [62, 52, 28, 0.9], [84, 68, 50, 1.5], [40, 74, 60, 0.2], [8, 82, 26, 1.1]]
export const Lifestyle = () => (
  <section id="lifestyle" className="lifestyle" data-bg="#140a06" data-fg={MILK} data-chapter>
    <h2 className="life-title"><Split text="Every snacking moment." /></h2>
    <div className="stack">
      {MOMENTS.map(([t, h, p, bg], i) => (
        <article className="stack-card" key={h} style={{ background: bg, zIndex: 10 + i, color: i === 1 ? INK : MILK }}>
          <span className="time">{t}</span>
          <div className="bites-side" aria-hidden>{BALLS.map(([l, t, z, d], i) => <i className="ball" key={i} style={{ left: `${l}%`, top: `${t}%`, width: z, height: z, animationDelay: `${d}s` }} />)}</div>
          <div><h3>{h}</h3><p>{p}</p></div>
        </article>
      ))}
    </div>
  </section>
)

export const CTA = () => (
  <section id="cta" className="sec cta" data-bg="#e4572e" data-fg={MILK} data-chapter>
    <div className="cta-copy over">
      <h2 className="cta-title"><Split text="Snack smarter." /></h2>
      <p>A 150 g pack of NIBBLŌ Chocolate Millet Bites.</p>
      <a href="#hero" className="btn big" data-magnet>Shop now</a>
    </div>
    <div className="ticker over"><div>{Array(8).fill('Shop now • Crunchy • Wholesome • Irresistible • ').map((t, i) => <span key={i}>{t}</span>)}</div></div>
  </section>
)
