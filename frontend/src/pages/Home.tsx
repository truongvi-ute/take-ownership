import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, formatMoney, imageUrl, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'

const CATEGORIES = [
  { value: '', label: '✦ Tất cả' },
  { value: 'laptop', label: '💻 Laptop' },
  { value: 'dien-thoai', label: '📱 Điện thoại' },
  { value: 'may-tinh-bang', label: '📟 Máy tính bảng' },
  { value: 'phu-kien', label: '🎧 Phụ kiện' },
]
const GRADES = [
  { value: '', label: 'Mọi grade' },
  { value: 'A', label: 'Grade A — Như mới' },
  { value: 'B', label: 'Grade B — Trầy nhẹ' },
  { value: 'C', label: 'Grade C — Trầy rõ' },
  { value: 'Parts', label: 'Parts — Linh kiện' },
]
const SORTS = [
  { value: '', label: 'Mặc định' },
  { value: 'price-asc', label: '↑ Giá tăng dần' },
  { value: 'price-desc', label: '↓ Giá giảm dần' },
  { value: 'battery-desc', label: '🔋 Pin cao nhất' },
  { value: 'battery-asc', label: '🪫 Pin thấp nhất' },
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

  useEffect(() => {
    getProducts({ search: search || undefined, category: category || undefined, grade: grade || undefined })
      .then(setProducts)
  }, [search, category, grade])

  const displayed = sortProducts(products, sort)

  return (
    <div>
      {/* ── Hero ── */}
      <div style={{
        background: 'linear-gradient(135deg, #073B4C 0%, #0a4f68 60%, #0d6680 100%)',
        padding: '48px 28px 52px',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Background blobs */}
        <div style={{
          position: 'absolute', top: -60, right: -60, width: 320, height: 320,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,214,160,.18) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: -40, left: '20%', width: 200, height: 200,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,193,69,.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative' }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(6,214,160,.15)', border: '1px solid rgba(6,214,160,.3)',
            borderRadius: 20, padding: '5px 14px', marginBottom: 18,
          }}>
            <span style={{ color: '#06D6A0', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.06em' }}>
              ♻️ THIẾT BỊ TÂN TRANG · CHẤT LƯỢNG KIỂM ĐỊNH
            </span>
          </div>

          <h1 style={{
            color: '#fff', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
            fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.03em',
            marginBottom: 14, maxWidth: 600,
          }}>
            Công nghệ tốt<br />
            <span style={{
              background: 'linear-gradient(90deg, #06D6A0, #FFC145)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>giá không cần cao</span>
          </h1>
          <p style={{
            color: 'rgba(255,255,255,.65)', fontSize: '1rem', maxWidth: 480,
            lineHeight: 1.6, marginBottom: 28,
          }}>
            Laptop, điện thoại, máy tính bảng tân trang — đã kiểm tra kỹ, có grade rõ ràng, bảo hành 30 ngày.
          </p>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
            {[
              { n: displayed.length, label: 'sản phẩm' },
              { n: '30 ngày', label: 'bảo hành' },
              { n: '4 grade', label: 'kiểm định' },
            ].map(s => (
              <div key={s.label}>
                <div style={{ color: '#06D6A0', fontWeight: 900, fontSize: '1.3rem', fontFamily: 'JetBrains Mono, monospace' }}>{s.n}</div>
                <div style={{ color: 'rgba(255,255,255,.5)', fontSize: '0.78rem', fontWeight: 600, marginTop: 1 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Filter bar ── */}
      <div style={{ background: 'var(--panel)', borderBottom: '1px solid rgba(7,59,76,.07)', position: 'sticky', top: 60, zIndex: 100 }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto',
          display: 'flex', gap: 10, padding: '12px 28px', flexWrap: 'wrap', alignItems: 'center',
        }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#5a7a85', fontSize: 14, pointerEvents: 'none' }}>🔍</span>
            <input
              placeholder="Tìm sản phẩm…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '9px 12px 9px 36px', borderRadius: 10,
                border: '1.5px solid #e0e9ec', fontFamily: 'inherit', fontSize: '0.9rem',
                outline: 'none', boxSizing: 'border-box', transition: 'border-color .15s, box-shadow .15s',
                background: 'var(--bg)',
              }}
              onFocus={e => { e.target.style.borderColor = '#06D6A0'; e.target.style.boxShadow = '0 0 0 3px rgba(6,214,160,.12)' }}
              onBlur={e => { e.target.style.borderColor = '#e0e9ec'; e.target.style.boxShadow = 'none' }}
            />
          </div>

          {/* Category chips */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CATEGORIES.map(c => (
              <button key={c.value} onClick={() => setCategory(c.value)}
                style={{
                  padding: '7px 14px', borderRadius: 20, fontFamily: 'inherit',
                  fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
                  border: category === c.value ? 'none' : '1.5px solid #e0e9ec',
                  background: category === c.value
                    ? 'linear-gradient(135deg, #06D6A0, #00c48c)'
                    : 'var(--bg)',
                  color: category === c.value ? 'var(--brand-ink)' : '#5a7a85',
                  boxShadow: category === c.value ? '0 3px 12px rgba(6,214,160,.35)' : 'none',
                  transition: 'all .15s',
                  transform: category === c.value ? 'scale(1.03)' : 'scale(1)',
                }}
              >{c.label}</button>
            ))}
          </div>

          {/* Grade + sort selects */}
          <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
            {[
              { value: grade, onChange: setGrade, options: GRADES },
              { value: sort, onChange: setSort, options: SORTS },
            ].map((sel, i) => (
              <select key={i} value={sel.value} onChange={e => sel.onChange(e.target.value)}
                style={{
                  padding: '8px 12px', borderRadius: 10, border: '1.5px solid #e0e9ec',
                  fontFamily: 'inherit', fontSize: '0.85rem', background: 'var(--bg)',
                  cursor: 'pointer', outline: 'none', color: 'var(--brand-ink)',
                }}>
                {sel.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ))}
          </div>

          <span style={{ fontSize: '0.78rem', color: '#5a7a85', fontFamily: 'JetBrains Mono, monospace', whiteSpace: 'nowrap' }}>
            {displayed.length} kết quả
          </span>
        </div>
      </div>

      {/* ── Grid ── */}
      <main style={{ padding: '28px 28px 48px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
          gap: 22,
        }}>
          {displayed.map(p => <ProductCard key={p.id} product={p} />)}
        </div>

        {displayed.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#5a7a85' }}>
            <div style={{ fontSize: 48, marginBottom: 14 }}>📦</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 6 }}>Không tìm thấy sản phẩm nào</div>
            <div style={{ fontSize: '0.88rem' }}>Thử thay đổi bộ lọc</div>
          </div>
        )}
      </main>
    </div>
  )
}

function ProductCard({ product: p }: { product: Product }) {
  const [hovered, setHovered] = useState(false)
  const soldOut = p.stock === 0
  const ring = GRADE_RING[p.grade] ?? '#06D6A0'

  return (
    <Link to={`/product/${p.id}`} style={{ textDecoration: 'none', display: 'block' }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: 'var(--panel)',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: hovered && !soldOut
            ? `0 20px 50px rgba(7,59,76,.18), 0 0 0 2px ${ring}55`
            : '0 2px 16px rgba(7,59,76,.08)',
          transform: hovered && !soldOut
            ? 'translateY(-8px) perspective(600px) rotateX(1deg)'
            : 'translateY(0) perspective(600px) rotateX(0deg)',
          transition: 'transform .28s cubic-bezier(.34,1.56,.64,1), box-shadow .28s ease',
          opacity: soldOut ? 0.6 : 1,
        }}
      >
        {/* Image */}
        <div style={{ position: 'relative', overflow: 'hidden', height: 200 }}>
          {imageUrl(p.image)
            ? <img src={imageUrl(p.image)!} alt={p.name}
                style={{
                  width: '100%', height: '100%', objectFit: 'cover', display: 'block',
                  transform: hovered && !soldOut ? 'scale(1.08)' : 'scale(1)',
                  transition: 'transform .35s ease',
                }} />
            : <div style={{
                width: '100%', height: '100%',
                background: `linear-gradient(135deg, ${ring}22, ${ring}10)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 48,
              }}>
                {p.category === 'laptop' ? '💻' : p.category === 'dien-thoai' ? '📱' : p.category === 'may-tinh-bang' ? '📟' : '🎧'}
              </div>
          }

          {/* Gradient overlay */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: 72,
            background: 'linear-gradient(to top, rgba(7,59,76,.4) 0%, transparent 100%)',
            pointerEvents: 'none',
          }} />

          {/* Grade badge */}
          <div style={{ position: 'absolute', top: 10, left: 10 }}>
            <GradeBadge grade={p.grade} />
          </div>

          {/* Gloss */}
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'linear-gradient(145deg, rgba(255,255,255,.12) 0%, transparent 50%)',
          }} />

          {soldOut && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(7,59,76,.55)', backdropFilter: 'blur(3px)',
            }}>
              <span style={{
                background: '#EF476F', color: '#fff', borderRadius: 10,
                padding: '7px 20px', fontWeight: 800, fontSize: '0.9rem',
                letterSpacing: '0.02em',
              }}>Hết hàng</span>
            </div>
          )}

          {/* Price over image */}
          {!soldOut && (
            <div style={{
              position: 'absolute', bottom: 10, right: 10,
              background: 'rgba(7,59,76,.8)', backdropFilter: 'blur(8px)',
              borderRadius: 8, padding: '4px 10px',
              fontFamily: 'JetBrains Mono, monospace', fontWeight: 800,
              color: '#fff', fontSize: '0.88rem',
            }}>
              {formatMoney(p.price)}
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: '14px 16px 18px' }}>
          <div style={{
            fontWeight: 700, fontSize: '0.95rem', marginBottom: 10,
            lineHeight: 1.35, color: 'var(--brand-ink)',
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {p.name}
          </div>

          {/* Battery */}
          {p.battery !== null && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                <span style={{ color: '#5a7a85', fontWeight: 600 }}>🔋 Pin</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 800, color: 'var(--brand-ink)' }}>
                  {p.battery}%
                </span>
              </div>
              <div style={{ background: '#e8eef0', borderRadius: 99, height: 7, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 99,
                  width: `${p.battery}%`,
                  background: p.battery >= 80
                    ? 'linear-gradient(90deg, #06D6A0, #00b386)'
                    : p.battery >= 50
                    ? 'linear-gradient(90deg, #FFC145, #e6a800)'
                    : 'linear-gradient(90deg, #EF476F, #c73353)',
                  boxShadow: p.battery >= 80
                    ? '0 0 6px rgba(6,214,160,.5)'
                    : p.battery >= 50
                    ? '0 0 6px rgba(255,193,69,.5)'
                    : '0 0 6px rgba(239,71,111,.4)',
                  transition: 'width .4s ease',
                }} />
              </div>
            </div>
          )}

          {/* Bottom row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            {!soldOut
              ? <span style={{
                  fontSize: '0.72rem', color: '#5a7a85',
                  background: '#f0f4f5', borderRadius: 6, padding: '2px 8px',
                  fontFamily: 'JetBrains Mono, monospace',
                }}>còn {p.stock}</span>
              : <span />
            }
            <span style={{
              fontSize: '0.8rem', color: hovered && !soldOut ? ring : '#5a7a85',
              fontWeight: 700, transition: 'color .2s',
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              Xem chi tiết {hovered && !soldOut ? '→' : ''}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
