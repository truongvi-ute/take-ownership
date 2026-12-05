import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, formatMoney, imageUrl, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'

const CATEGORIES = [
  { value: '', label: 'Tất cả', icon: '✦' },
  { value: 'laptop', label: 'Laptop', icon: '💻' },
  { value: 'dien-thoai', label: 'Điện thoại', icon: '📱' },
  { value: 'may-tinh-bang', label: 'Máy tính bảng', icon: '📟' },
  { value: 'phu-kien', label: 'Phụ kiện', icon: '🎧' },
]
const GRADES = [
  { value: '', label: 'Mọi grade' },
  { value: 'A', label: 'Grade A' },
  { value: 'B', label: 'Grade B' },
  { value: 'C', label: 'Grade C' },
  { value: 'Parts', label: 'Parts' },
]
const SORTS = [
  { value: '', label: 'Mặc định' },
  { value: 'price-asc', label: '↑ Giá tăng' },
  { value: 'price-desc', label: '↓ Giá giảm' },
  { value: 'battery-desc', label: '🔋 Pin cao' },
  { value: 'battery-asc', label: '🪫 Pin thấp' },
]

const GRADE_RING: Record<string, string> = {
  A: '#06D6A0', B: '#FFC145', C: '#F78C6B', Parts: '#EF476F',
}

function sortProducts(products: Product[], sort: string): Product[] {
  const copy = [...products]
  switch (sort) {
    case 'price-asc':    return copy.sort((a, b) => a.price - b.price)
    case 'price-desc':   return copy.sort((a, b) => b.price - a.price)
    case 'battery-desc': return copy.sort((a, b) => (b.battery ?? -1) - (a.battery ?? -1))
    case 'battery-asc':  return copy.sort((a, b) => (a.battery ?? 999) - (b.battery ?? 999))
    default: return copy
  }
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getProducts({ search: search || undefined, category: category || undefined, grade: grade || undefined })
      .then(setProducts)
  }, [search, category, grade])

  const displayed = sortProducts(products, sort)

  return (
    <div>
      {/* ═══ HERO ═══ */}
      <section style={{
        background: 'linear-gradient(160deg, var(--c-ink) 0%, #0d5570 55%, #0f6b8a 100%)',
        padding: 'var(--sp-48) var(--sp-24) 56px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Ambient blobs */}
        <div aria-hidden style={{
          position: 'absolute', top: -80, right: -80, width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,214,160,.2) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />
        <div aria-hidden style={{
          position: 'absolute', bottom: -60, left: '15%', width: 280, height: 280, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,193,69,.12) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 1040, margin: '0 auto', position: 'relative' }}>
          {/* Eyebrow */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-6)',
            background: 'rgba(6,214,160,.12)',
            border: '1px solid rgba(6,214,160,.25)',
            borderRadius: 'var(--r-full)',
            padding: 'var(--sp-4) var(--sp-16)',
            marginBottom: 'var(--sp-20)',
          }}>
            <span style={{ color: 'var(--c-green)', fontSize: 'var(--t-11)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              ♻️ Thiết bị tân trang · Kiểm định chất lượng
            </span>
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: 'clamp(var(--t-28), 4.5vw, var(--t-40))',
            fontWeight: 900, lineHeight: 1.12,
            letterSpacing: '-0.03em',
            color: '#fff', marginBottom: 'var(--sp-16)',
            maxWidth: 560,
          }}>
            Công nghệ tốt<br />
            <span style={{
              background: 'linear-gradient(90deg, var(--c-green) 0%, var(--c-yellow) 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>giá không cần cao</span>
          </h1>

          <p style={{
            fontSize: 'var(--t-16)', color: 'rgba(255,255,255,.58)',
            lineHeight: 1.65, maxWidth: 440, marginBottom: 'var(--sp-32)',
          }}>
            Laptop, điện thoại, máy tính bảng tân trang — đã kiểm tra kỹ,
            grade rõ ràng, bảo hành 30 ngày.
          </p>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 'var(--sp-32)', flexWrap: 'wrap' }}>
            {[
              { n: `${displayed.length}+`, l: 'sản phẩm' },
              { n: '30 ngày', l: 'bảo hành' },
              { n: '4 cấp', l: 'kiểm định' },
              { n: '100%', l: 'đã test' },
            ].map(s => (
              <div key={s.l}>
                <div style={{ color: 'var(--c-green)', fontWeight: 900, fontSize: 'var(--t-20)', fontFamily: "'JetBrains Mono', monospace", lineHeight: 1 }}>{s.n}</div>
                <div style={{ color: 'rgba(255,255,255,.45)', fontSize: 'var(--t-12)', fontWeight: 500, marginTop: 3 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FILTER BAR ═══ */}
      <div style={{
        background: 'var(--c-surface)',
        borderBottom: '1px solid rgba(7,59,76,.07)',
        position: 'sticky', top: 56, zIndex: 100,
        boxShadow: '0 2px 12px rgba(7,59,76,.05)',
      }}>
        <div style={{
          maxWidth: 1040, margin: '0 auto',
          display: 'flex', gap: 'var(--sp-12)',
          padding: 'var(--sp-12) var(--sp-24)',
          alignItems: 'center', flexWrap: 'wrap',
        }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
              style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
              <circle cx="6" cy="6" r="4.5" stroke="#9bb5bc" strokeWidth="1.5"/>
              <path d="M9.5 9.5L12 12" stroke="#9bb5bc" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              ref={searchRef}
              placeholder="Tìm sản phẩm…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', padding: 'var(--sp-8) var(--sp-12) var(--sp-8) 32px',
                borderRadius: 'var(--r-10)', border: '1.5px solid var(--c-mist)',
                fontFamily: 'inherit', fontSize: 'var(--t-13)',
                outline: 'none', boxSizing: 'border-box',
                background: 'var(--c-raised)',
                transition: 'border-color .15s, box-shadow .15s',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--c-green)'; e.target.style.boxShadow = '0 0 0 3px rgba(6,214,160,.14)' }}
              onBlur={e => { e.target.style.borderColor = 'var(--c-mist)'; e.target.style.boxShadow = 'none' }}
            />
          </div>

          {/* Category chips */}
          <div style={{ display: 'flex', gap: 'var(--sp-6)', flexWrap: 'wrap' }}>
            {CATEGORIES.map(c => {
              const active = category === c.value
              return (
                <button key={c.value} onClick={() => setCategory(c.value)} style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  padding: 'var(--sp-6) var(--sp-12)',
                  borderRadius: 'var(--r-full)',
                  border: active ? 'none' : '1.5px solid var(--c-mist)',
                  background: active ? 'var(--c-green)' : 'transparent',
                  color: active ? 'var(--c-ink)' : 'var(--c-muted)',
                  fontSize: 'var(--t-12)', fontWeight: active ? 700 : 500,
                  cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: active ? 'var(--sh-green)' : 'none',
                  transition: 'all .18s var(--ease-spring)',
                  transform: active ? 'scale(1.04)' : 'scale(1)',
                }}>
                  <span style={{ fontSize: 11 }}>{c.icon}</span>
                  {c.label}
                </button>
              )
            })}
          </div>

          {/* Grade + sort */}
          <div style={{ display: 'flex', gap: 'var(--sp-8)', marginLeft: 'auto' }}>
            {[
              { value: grade, onChange: setGrade, opts: GRADES },
              { value: sort, onChange: setSort, opts: SORTS },
            ].map((sel, i) => (
              <select key={i} value={sel.value} onChange={e => sel.onChange(e.target.value)}
                style={{
                  padding: 'var(--sp-6) var(--sp-12)', borderRadius: 'var(--r-8)',
                  border: '1.5px solid var(--c-mist)',
                  fontFamily: 'inherit', fontSize: 'var(--t-12)',
                  background: 'var(--c-raised)', cursor: 'pointer', outline: 'none',
                  color: 'var(--c-ink)',
                }}>
                {sel.opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ))}
          </div>

          {/* Count */}
          <span style={{ fontSize: 'var(--t-12)', color: 'var(--c-faint)', fontFamily: "'JetBrains Mono', monospace", whiteSpace: 'nowrap' }}>
            {displayed.length} kq
          </span>
        </div>
      </div>

      {/* ═══ GRID ═══ */}
      <main style={{ padding: 'var(--sp-32) var(--sp-24) var(--sp-64)', maxWidth: 1040, margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(224px, 1fr))',
          gap: 'var(--sp-20)',
        }}>
          {displayed.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>

        {displayed.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--sp-64) 0', color: 'var(--c-muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 'var(--sp-16)' }}>📦</div>
            <div style={{ fontWeight: 700, fontSize: 'var(--t-16)', marginBottom: 'var(--sp-8)', color: 'var(--c-ink)' }}>
              Không tìm thấy sản phẩm
            </div>
            <div style={{ fontSize: 'var(--t-13)' }}>Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</div>
          </div>
        )}
      </main>
    </div>
  )
}

function ProductCard({ product: p, index }: { product: Product; index: number }) {
  const [hovered, setHovered] = useState(false)
  const soldOut = p.stock === 0
  const ring = GRADE_RING[p.grade] ?? '#06D6A0'
  const battColor = (p.battery ?? 0) >= 80 ? '#06D6A0' : (p.battery ?? 0) >= 50 ? '#FFC145' : '#EF476F'
  const isLowStock = !soldOut && p.stock <= 3

  return (
    <Link to={`/product/${p.id}`} style={{ textDecoration: 'none', display: 'block' }}>
      <article
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: 'var(--c-surface)',
          borderRadius: 'var(--r-20)',
          overflow: 'hidden',
          boxShadow: hovered && !soldOut
            ? `var(--sh-xl), 0 0 0 2px ${ring}44`
            : 'var(--sh-sm)',
          transform: hovered && !soldOut
            ? `translateY(-8px) perspective(800px) rotateX(1.5deg)`
            : 'translateY(0) perspective(800px) rotateX(0deg)',
          transition: 'transform .3s var(--ease-spring), box-shadow .3s ease',
          opacity: soldOut ? 0.55 : 1,
          animation: `fadeUp .4s var(--ease-out) ${index * 0.03}s both`,
        }}
      >
        {/* ── Image zone ── */}
        <div style={{ position: 'relative', overflow: 'hidden', aspectRatio: '4/3' }}>
          {imageUrl(p.image)
            ? <img src={imageUrl(p.image)!} alt={p.name} style={{
                width: '100%', height: '100%', objectFit: 'cover',
                transform: hovered && !soldOut ? 'scale(1.07)' : 'scale(1)',
                transition: 'transform .35s var(--ease-out)',
              }} />
            : <div style={{
                width: '100%', height: '100%',
                background: `linear-gradient(145deg, ${ring}1A, ${ring}09)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 48, color: ring,
              }}>
                {p.category === 'laptop' ? '💻' : p.category === 'dien-thoai' ? '📱' : p.category === 'may-tinh-bang' ? '📟' : '🎧'}
              </div>
          }

          {/* Vignette bottom */}
          <div aria-hidden style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
            background: 'linear-gradient(to top, rgba(7,59,76,.5), transparent)',
            pointerEvents: 'none',
          }} />
          {/* Top-left gloss */}
          <div aria-hidden style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'linear-gradient(145deg, rgba(255,255,255,.12) 0%, transparent 50%)',
          }} />

          {/* Grade badge — top left */}
          <div style={{ position: 'absolute', top: 10, left: 10 }}>
            <GradeBadge grade={p.grade} />
          </div>

          {/* Price — bottom right over image */}
          {!soldOut && (
            <div style={{
              position: 'absolute', bottom: 10, right: 10,
              background: 'rgba(7,59,76,.75)', backdropFilter: 'blur(8px)',
              borderRadius: 'var(--r-8)',
              padding: '4px 10px',
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 700,
              color: '#fff', fontSize: 'var(--t-13)',
            }}>{formatMoney(p.price)}</div>
          )}

          {/* Low stock pill */}
          {isLowStock && (
            <div style={{
              position: 'absolute', top: 10, right: 10,
              background: 'rgba(255,193,69,.9)', backdropFilter: 'blur(4px)',
              borderRadius: 'var(--r-full)', padding: '3px 10px',
              fontSize: 'var(--t-10)', fontWeight: 700, color: '#5a3800',
            }}>còn {p.stock}</div>
          )}

          {soldOut && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(7,59,76,.5)', backdropFilter: 'blur(3px)',
            }}>
              <span style={{
                background: 'var(--c-red)', color: '#fff',
                borderRadius: 'var(--r-8)', padding: 'var(--sp-6) var(--sp-16)',
                fontWeight: 800, fontSize: 'var(--t-13)', letterSpacing: '0.03em',
              }}>Hết hàng</span>
            </div>
          )}
        </div>

        {/* ── Body ── */}
        <div style={{ padding: 'var(--sp-16)' }}>
          {/* Name */}
          <div style={{
            fontWeight: 700, fontSize: 'var(--t-14)', lineHeight: 1.4,
            color: 'var(--c-ink)', marginBottom: 'var(--sp-12)',
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
            minHeight: '2.8em',
          }}>{p.name}</div>

          {/* Battery */}
          {p.battery !== null && (
            <div style={{ marginBottom: 'var(--sp-12)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                <span style={{ fontSize: 'var(--t-11)', color: 'var(--c-faint)', fontWeight: 600 }}>Pin</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 'var(--t-12)', color: battColor }}>
                  {p.battery}%
                </span>
              </div>
              <div style={{ background: 'var(--c-mist)', borderRadius: 'var(--r-full)', height: 6, overflow: 'hidden', opacity: 0.6 }}>
                <div style={{
                  height: '100%', borderRadius: 'var(--r-full)',
                  width: `${p.battery}%`, background: battColor,
                  boxShadow: `0 0 6px ${battColor}80`,
                  transition: 'width .5s var(--ease-out)',
                }} />
              </div>
            </div>
          )}

          {/* Footer row */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            paddingTop: 'var(--sp-12)',
            borderTop: '1px solid rgba(7,59,76,.06)',
          }}>
            <span style={{ fontSize: 'var(--t-12)', color: 'var(--c-faint)', fontFamily: "'JetBrains Mono', monospace" }}>
              {!soldOut ? `${p.stock} còn` : '—'}
            </span>
            <span style={{
              fontSize: 'var(--t-12)', fontWeight: 700,
              color: hovered && !soldOut ? ring : 'var(--c-faint)',
              display: 'flex', alignItems: 'center', gap: 3,
              transition: 'color .2s',
            }}>
              Xem {hovered && !soldOut ? '→' : ''}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
