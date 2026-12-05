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

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')

  useEffect(() => {
    getProducts({ search: search || undefined, category: category || undefined, grade: grade || undefined })
      .then(setProducts)
  }, [search, category, grade])

  return (
    <main style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <input
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200, padding: '8px 12px', borderRadius: 8, border: '1px solid #cdd8db', fontFamily: 'inherit' }}
        />
        <select value={category} onChange={e => setCategory(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cdd8db', fontFamily: 'inherit' }}>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cdd8db', fontFamily: 'inherit' }}>
          {GRADES.map(g => <option key={g} value={g}>{g || 'All grades'}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
        {products.map(p => (
          <Link key={p.id} to={`/product/${p.id}`} style={{ textDecoration: 'none' }}>
            <div style={{
              background: 'var(--panel)', borderRadius: 12, overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(7,59,76,.07)', opacity: p.stock === 0 ? 0.6 : 1
            }}>
              {imageUrl(p.image)
                ? <img src={imageUrl(p.image)!} alt={p.name} style={{ width: '100%', height: 180, objectFit: 'cover' }} />
                : <div style={{ width: '100%', height: 180, background: '#e0e9ec' }} />
              }
              <div style={{ padding: '12px 14px' }}>
                <div style={{ marginBottom: 6 }}><GradeBadge grade={p.grade} /></div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{p.name}</div>
                {p.battery !== null && (
                  <div style={{ fontSize: '0.8rem', color: '#5a7a85', marginBottom: 4 }}>
                    Battery: <b style={{ fontFamily: 'JetBrains Mono, monospace' }}>{p.battery}%</b>
                  </div>
                )}
                <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: 8 }}>{formatMoney(p.price)}</div>
                {p.stock === 0 && (
                  <div style={{ marginTop: 6, color: '#EF476F', fontWeight: 600, fontSize: '0.8rem' }}>Sold out</div>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}
