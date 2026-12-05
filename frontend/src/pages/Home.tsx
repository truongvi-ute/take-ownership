import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, formatMoney, imageUrl, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'

const CATEGORIES = [
  { value: '', label: 'All categories' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'dien-thoai', label: 'Điện thoại' },
  { value: 'may-tinh-bang', label: 'Máy tính bảng' },
  { value: 'phu-kien', label: 'Phụ kiện' },
]
const GRADES = ['', 'A', 'B', 'C', 'Parts']
const SORTS = [
  { value: '', label: 'Default' },
  { value: 'price-asc', label: 'Price ↑' },
  { value: 'price-desc', label: 'Price ↓' },
  { value: 'battery-desc', label: 'Battery ↓' },
  { value: 'battery-asc', label: 'Battery ↑' },
]

function sortProducts(products: Product[], sort: string): Product[] {
  const copy = [...products]
  switch (sort) {
    case 'price-asc':  return copy.sort((a, b) => a.price - b.price)
    case 'price-desc': return copy.sort((a, b) => b.price - a.price)
    case 'battery-desc': return copy.sort((a, b) => (b.battery ?? -1) - (a.battery ?? -1))
    case 'battery-asc':  return copy.sort((a, b) => (a.battery ?? 999) - (b.battery ?? 999))
    default: return copy
  }
}

const selectStyle: React.CSSProperties = {
  padding: '9px 12px', borderRadius: 8, border: '1.5px solid #cdd8db',
  fontFamily: 'inherit', fontSize: '0.9rem', background: '#fff', cursor: 'pointer',
  outline: 'none',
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
  const inStock = displayed.filter(p => p.stock > 0).length

  return (
    <main style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          placeholder="Search products…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            flex: 1, minWidth: 200, padding: '9px 14px', borderRadius: 8,
            border: '1.5px solid #cdd8db', fontFamily: 'inherit', fontSize: '0.9rem', outline: 'none',
          }}
        />
        <select value={category} onChange={e => setCategory(e.target.value)} style={selectStyle}>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)} style={selectStyle}>
          {GRADES.map(g => <option key={g} value={g}>{g || 'All grades'}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} style={selectStyle}>
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* Count */}
      <div style={{ fontSize: '0.82rem', color: '#5a7a85', marginBottom: 16 }}>
        {displayed.length} product{displayed.length !== 1 ? 's' : ''}{' '}
        {displayed.length !== inStock && <span>· <b style={{ color: '#EF476F' }}>{displayed.length - inStock} sold out</b></span>}
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 20 }}>
        {displayed.map(p => (
          <Link key={p.id} to={`/product/${p.id}`} style={{ textDecoration: 'none' }}>
            <div style={{
              background: 'var(--panel, #fff)', borderRadius: 14, overflow: 'hidden',
              boxShadow: '0 2px 10px rgba(7,59,76,.08)',
              opacity: p.stock === 0 ? 0.65 : 1,
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
              onMouseEnter={e => {
                if (p.stock > 0) {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'
                  ;(e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(7,59,76,.14)'
                }
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = ''
                ;(e.currentTarget as HTMLElement).style.boxShadow = '0 2px 10px rgba(7,59,76,.08)'
              }}
            >
              {/* Image */}
              <div style={{ position: 'relative' }}>
                {imageUrl(p.image)
                  ? <img src={imageUrl(p.image)!} alt={p.name} style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }} />
                  : <div style={{ width: '100%', height: 180, background: '#e0e9ec' }} />
                }
                {p.stock === 0 && (
                  <div style={{
                    position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(7,59,76,0.45)',
                  }}>
                    <span style={{ background: '#EF476F', color: '#fff', borderRadius: 6, padding: '4px 12px', fontWeight: 700, fontSize: '0.85rem' }}>
                      Sold out
                    </span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div style={{ padding: '12px 14px' }}>
                <div style={{ marginBottom: 7 }}><GradeBadge grade={p.grade} /></div>
                <div style={{ fontWeight: 600, marginBottom: 4, lineHeight: 1.3, fontSize: '0.95rem' }}>{p.name}</div>
                {p.battery !== null && (
                  <div style={{ marginBottom: 6 }}>
                    <div style={{ fontSize: '0.78rem', color: '#5a7a85', marginBottom: 3 }}>
                      Battery: <b style={{ fontFamily: 'JetBrains Mono, monospace', color: '#073B4C' }}>{p.battery}%</b>
                    </div>
                    <div style={{ background: '#e0e9ec', borderRadius: 4, height: 5 }}>
                      <div style={{
                        height: 5, borderRadius: 4, width: `${p.battery}%`,
                        background: p.battery >= 80 ? '#06D6A0' : p.battery >= 50 ? '#FFC145' : '#EF476F',
                        transition: 'width 0.3s',
                      }} />
                    </div>
                  </div>
                )}
                <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: 8, fontFamily: 'JetBrains Mono, monospace' }}>
                  {formatMoney(p.price)}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {displayed.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px 0', color: '#5a7a85' }}>
          No products match your filters.
        </div>
      )}
    </main>
  )
}
