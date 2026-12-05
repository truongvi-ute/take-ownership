import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, formatMoney, imageUrl, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'

/* ─── constants ───────────────────────────────────────────── */
const CATS = [
  { v: '', label: 'Tất cả' },
  { v: 'laptop',         label: 'Laptop' },
  { v: 'dien-thoai',     label: 'Điện thoại' },
  { v: 'may-tinh-bang',  label: 'Máy tính bảng' },
  { v: 'phu-kien',       label: 'Phụ kiện' },
]
const GRADES = [
  { v: '', l: 'Mọi grade' }, { v: 'A', l: 'Grade A' },
  { v: 'B', l: 'Grade B' },  { v: 'C', l: 'Grade C' },
  { v: 'Parts', l: 'Parts' },
]
const SORTS = [
  { v: '', l: 'Mặc định' },
  { v: 'price-asc',    l: '↑ Giá' },
  { v: 'price-desc',   l: '↓ Giá' },
  { v: 'battery-desc', l: '🔋 Pin cao' },
  { v: 'battery-asc',  l: '🪫 Pin thấp' },
]

function sortBy(arr: Product[], s: string) {
  const c = [...arr]
  if (s === 'price-asc')    return c.sort((a, b) => a.price - b.price)
  if (s === 'price-desc')   return c.sort((a, b) => b.price - a.price)
  if (s === 'battery-desc') return c.sort((a, b) => (b.battery ?? -1) - (a.battery ?? -1))
  if (s === 'battery-asc')  return c.sort((a, b) => (a.battery ?? 999) - (b.battery ?? 999))
  return c
}

/* ─── Home ─────────────────────────────────────────────────── */
export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch]     = useState('')
  const [cat, setCat]           = useState('')
  const [grade, setGrade]       = useState('')
  const [sort, setSort]         = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getProducts({ search: search || undefined, category: cat || undefined, grade: grade || undefined })
      .then(setProducts)
  }, [search, cat, grade])

  const list = sortBy(products, sort)

  return (
    <div>

      {/* ══ HERO — dark zone, 1 message, no CTAs ══ */}
      <section style={{
        background: 'linear-gradient(155deg, #061E26 0%, #0C3E52 55%, #0E5068 100%)',
        padding: 'var(--s48) var(--s24) var(--s56)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Soft light bleed — accent used as ambient, not UI */}
        <div aria-hidden style={{
          position: 'absolute', top: -120, right: -120,
          width: 480, height: 480, borderRadius: '50%', pointerEvents: 'none',
          background: 'radial-gradient(circle, rgba(5,201,143,.14) 0%, transparent 60%)',
        }} />
        <div aria-hidden style={{
          position: 'absolute', bottom: -80, left: '25%',
          width: 300, height: 300, borderRadius: '50%', pointerEvents: 'none',
          background: 'radial-gradient(circle, rgba(245,183,49,.09) 0%, transparent 60%)',
        }} />

        <div style={{ maxWidth: 1040, margin: '0 auto', position: 'relative' }}>
          {/* Category tag — quiet, not flashy */}
          <p style={{
            fontSize: 'var(--f11)', fontWeight: 600, letterSpacing: '0.1em',
            textTransform: 'uppercase', color: 'rgba(5,201,143,.75)',
            marginBottom: 'var(--s16)',
          }}>Thiết bị tân trang · kiểm định chất lượng</p>

          {/* Headline — weight contrast: heavy/light alternation */}
          <h1 style={{
            fontSize: 'clamp(var(--f28), 4vw, var(--f40))',
            lineHeight: 1.1, letterSpacing: '-0.03em',
            color: '#fff', marginBottom: 'var(--s16)', maxWidth: 520,
          }}>
            <span style={{ fontWeight: 900 }}>Công nghệ tốt</span><br />
            <span style={{ fontWeight: 300, color: 'rgba(255,255,255,.65)' }}>giá không cần cao</span>
          </h1>

          <p style={{ fontSize: 'var(--f14)', color: 'rgba(255,255,255,.45)', lineHeight: 1.7, maxWidth: 400, marginBottom: 'var(--s40)' }}>
            Laptop, điện thoại, máy tính bảng — đã kiểm tra kỹ,
            grade rõ ràng, bảo hành 30 ngày.
          </p>

          {/* Stats — mono font, restrained */}
          <div style={{ display: 'flex', gap: 'var(--s40)', flexWrap: 'wrap' }}>
            {[
              { n: `${list.length}`, l: 'sản phẩm' },
              { n: '30 ngày', l: 'bảo hành' },
              { n: '4 cấp', l: 'kiểm định' },
            ].map(s => (
              <div key={s.l}>
                <div style={{ color: 'rgba(5,201,143,.9)', fontWeight: 700, fontSize: 'var(--f20)', fontFamily: "'JetBrains Mono', monospace", lineHeight: 1 }}>{s.n}</div>
                <div style={{ color: 'rgba(255,255,255,.35)', fontSize: 'var(--f12)', marginTop: 4 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FILTER — neutral zone, sticky ══ */}
      <div style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--line)',
        position: 'sticky', top: 56, zIndex: 100,
      }}>
        <div style={{
          maxWidth: 1040, margin: '0 auto',
          display: 'flex', gap: 'var(--s10)', alignItems: 'center',
          padding: 'var(--s10) var(--s24)', flexWrap: 'wrap',
        }}>

          {/* Search — input with inline icon */}
          <div style={{ position: 'relative', flex: '1 1 180px', minWidth: 160 }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
              <circle cx="5.5" cy="5.5" r="4" stroke="var(--ink3)" strokeWidth="1.4"/>
              <path d="M9 9L11.5 11.5" stroke="var(--ink3)" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            <input ref={inputRef}
              placeholder="Tìm sản phẩm…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', padding: 'var(--s8) var(--s10) var(--s8) var(--s28)',
                borderRadius: 'var(--r8)', border: '1px solid var(--line)',
                fontSize: 'var(--f13)', background: 'var(--bg)',
                outline: 'none', boxSizing: 'border-box', transition: 'border-color var(--fast)',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--green)'; e.target.style.boxShadow = '0 0 0 3px rgba(5,201,143,.13)' }}
              onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none' }}
            />
          </div>

          {/* Category — pill group, only 1 active accent */}
          <div style={{ display: 'flex', gap: 'var(--s4)', flexWrap: 'wrap' }}>
            {CATS.map(c => {
              const active = cat === c.v
              return (
                <button key={c.v} onClick={() => setCat(c.v)} style={{
                  padding: 'var(--s4) var(--s12)',
                  borderRadius: 'var(--rF)',
                  border: `1px solid ${active ? 'var(--green)' : 'var(--line)'}`,
                  background: active ? 'var(--green)' : 'transparent',
                  color: active ? 'var(--ink)' : 'var(--ink2)',
                  fontSize: 'var(--f12)', fontWeight: active ? 600 : 400,
                  cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: active ? 'var(--z-green)' : 'none',
                  transition: `all var(--fast) var(--spring)`,
                  transform: active ? 'scale(1.03)' : 'scale(1)',
                }}>{c.label}</button>
              )
            })}
          </div>

          {/* Grade + sort — compact selects, right-aligned */}
          <div style={{ display: 'flex', gap: 'var(--s6)', marginLeft: 'auto' }}>
            {[{ v: grade, s: setGrade, o: GRADES }, { v: sort, s: setSort, o: SORTS }].map((sel, i) => (
              <select key={i} value={sel.v} onChange={e => sel.s(e.target.value)}
                style={{
                  padding: 'var(--s6) var(--s10)',
                  border: '1px solid var(--line)', borderRadius: 'var(--r6)',
                  fontSize: 'var(--f12)', background: 'var(--bg)',
                  color: 'var(--ink)', cursor: 'pointer', outline: 'none',
                }}>
                {sel.o.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
            ))}
          </div>

          {/* Count */}
          <span style={{ fontSize: 'var(--f11)', color: 'var(--ink3)', fontFamily: "'JetBrains Mono', monospace", whiteSpace: 'nowrap' }}>
            {list.length} kết quả
          </span>
        </div>
      </div>

      {/* ══ GRID — light zone, cards breathe ══ */}
      <main style={{ padding: 'var(--s28) var(--s24) var(--s64)', maxWidth: 1040, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--s16)' }}>
          {list.map((p, i) => <Card key={p.id} p={p} i={i} />)}
        </div>

        {list.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--s64) 0' }}>
            <div style={{ fontSize: 48, marginBottom: 'var(--s16)', opacity: .4 }}>📦</div>
            <p style={{ fontWeight: 600, color: 'var(--ink)', marginBottom: 'var(--s8)' }}>Không tìm thấy sản phẩm</p>
            <p style={{ fontSize: 'var(--f13)', color: 'var(--ink2)' }}>Thử thay đổi bộ lọc</p>
          </div>
        )}
      </main>
    </div>
  )
}

/* ─── Card — visual ratio: 58% image / 42% info ─────────── */
function Card({ p, i }: { p: Product; i: number }) {
  const [hov, setHov] = useState(false)
  const sold = p.stock === 0
  const low  = !sold && p.stock <= 3

  /* Battery color — semantic only */
  const batC = (p.battery ?? 0) >= 80 ? 'var(--green)' : (p.battery ?? 0) >= 50 ? 'var(--yellow)' : 'var(--red)'

  return (
    <Link to={`/product/${p.id}`} style={{ display: 'block', textDecoration: 'none' }}>
      <article
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          background: 'var(--surface)',
          borderRadius: 'var(--r16)',
          overflow: 'hidden',
          border: `1px solid ${hov && !sold ? 'rgba(5,201,143,.28)' : 'var(--line)'}`,
          boxShadow: hov && !sold ? 'var(--z4)' : 'var(--z1)',
          transform: hov && !sold ? 'translateY(-6px)' : 'none',
          transition: `transform var(--mid) var(--spring), box-shadow var(--mid), border-color var(--mid)`,
          opacity: sold ? .55 : 1,
          animation: `fadeUp var(--slow) var(--ease-o) ${i * .025}s both`,
        }}
      >
        {/* ── Image — 58% of card ── */}
        <div style={{ position: 'relative', aspectRatio: '16/10', overflow: 'hidden' }}>
          {imageUrl(p.image)
            ? <img src={imageUrl(p.image)!} alt={p.name} style={{
                width: '100%', height: '100%', objectFit: 'cover',
                transform: hov && !sold ? 'scale(1.05)' : 'scale(1)',
                transition: `transform .4s var(--ease-o)`,
              }} />
            : <div style={{
                width: '100%', height: '100%', background: 'var(--lift)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 36, opacity: .5,
              }}>
                {p.category === 'laptop' ? '💻' : p.category === 'dien-thoai' ? '📱' : p.category === 'may-tinh-bang' ? '📟' : '🎧'}
              </div>
          }

          {/* Vignette — depth cue, helps text readability */}
          <div aria-hidden style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'linear-gradient(to top, rgba(10,46,58,.48) 0%, transparent 50%)',
          }} />

          {/* Grade — top left, quiet */}
          <div style={{ position: 'absolute', top: 8, left: 8 }}>
            <GradeBadge grade={p.grade} />
          </div>

          {/* Low stock — top right, warning only */}
          {low && (
            <div style={{
              position: 'absolute', top: 8, right: 8,
              background: 'var(--yellow-bg)', border: '1px solid rgba(245,183,49,.35)',
              color: 'var(--grade-B-c)', borderRadius: 'var(--rF)',
              padding: '2px 8px', fontSize: 'var(--f10)', fontWeight: 700,
            }}>còn {p.stock}</div>
          )}

          {/* Price — bottom right over image, single data point */}
          {!sold && (
            <div style={{
              position: 'absolute', bottom: 8, right: 8,
              background: 'rgba(10,46,58,.7)', backdropFilter: 'blur(8px)',
              color: '#fff', borderRadius: 'var(--r6)',
              padding: '3px 9px', fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700, fontSize: 'var(--f12)',
            }}>{formatMoney(p.price)}</div>
          )}

          {sold && (
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(10,46,58,.48)', backdropFilter: 'blur(3px)',
            }}>
              <span style={{ background: 'var(--red)', color: '#fff', borderRadius: 'var(--r6)', padding: 'var(--s6) var(--s16)', fontWeight: 700, fontSize: 'var(--f12)' }}>Hết hàng</span>
            </div>
          )}
        </div>

        {/* ── Info — 42% of card ── */}
        <div style={{ padding: 'var(--s12) var(--s14) var(--s14)' }}>
          {/* Name — 2 lines max, fixed height so grid aligns */}
          <p style={{
            fontWeight: 600, fontSize: 'var(--f13)', lineHeight: 1.45, color: 'var(--ink)',
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
            minHeight: '2.9em', marginBottom: 'var(--s10)',
          }}>{p.name}</p>

          {/* Battery — only if exists */}
          {p.battery !== null && (
            <div style={{ marginBottom: 'var(--s10)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 'var(--f10)', color: 'var(--ink3)', fontWeight: 500 }}>Pin</span>
                <span style={{ fontSize: 'var(--f11)', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: batC }}>{p.battery}%</span>
              </div>
              {/* Track */}
              <div style={{ height: 4, background: 'var(--line)', borderRadius: 'var(--rF)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${p.battery}%`, background: batC, borderRadius: 'var(--rF)', transition: 'width .5s var(--ease-o)' }} />
              </div>
            </div>
          )}

          {/* Footer — stock + hover hint */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 'var(--f10)', color: 'var(--ink3)', fontFamily: "'JetBrains Mono', monospace" }}>
              {!sold ? `${p.stock} còn` : '—'}
            </span>
            <span style={{
              fontSize: 'var(--f11)', fontWeight: 600,
              color: hov && !sold ? 'var(--green)' : 'transparent',
              transition: `color var(--fast)`,
            }}>Xem chi tiết →</span>
          </div>
        </div>
      </article>
    </Link>
  )
}
