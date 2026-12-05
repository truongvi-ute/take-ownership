import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, formatMoney, imageUrl, GRADE_LABEL, GRADE_COLOR, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'
import { useCart } from '../hooks/useCart'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { add } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (id) getProduct(Number(id)).then(setProduct)
  }, [id])

  if (!product) return <div style={{ padding: 24 }}>Loading…</div>

  const soldOut = product.stock === 0

  function handleAdd() {
    if (!product || soldOut) return
    add(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <button
        onClick={() => navigate(-1)}
        style={{ background: 'none', border: 'none', color: 'var(--brand-info)', marginBottom: 16, cursor: 'pointer', fontSize: '0.9rem' }}
      >
        ← Back
      </button>
      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
        {imageUrl(product.image)
          ? <img src={imageUrl(product.image)!} alt={product.name}
              style={{ width: 320, height: 280, objectFit: 'cover', borderRadius: 12, flexShrink: 0 }} />
          : <div style={{ width: 320, height: 280, background: '#e0e9ec', borderRadius: 12, flexShrink: 0 }} />
        }
        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ marginBottom: 10 }}><GradeBadge grade={product.grade} /></div>
          <h1 style={{ fontSize: '1.4rem', marginBottom: 8 }}>{product.name}</h1>
          <div style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 12 }}>{formatMoney(product.price)}</div>

          {product.battery !== null && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: '0.85rem', color: '#5a7a85', marginBottom: 4 }}>
                Battery: <b style={{ fontFamily: 'JetBrains Mono, monospace' }}>{product.battery}%</b>
              </div>
              <div style={{ background: '#e0e9ec', borderRadius: 8, height: 8, width: 160 }}>
                <div style={{
                  height: 8, borderRadius: 8, width: `${product.battery}%`,
                  background: product.battery >= 80 ? '#06D6A0' : product.battery >= 50 ? '#FFC145' : '#EF476F'
                }} />
              </div>
            </div>
          )}

          <div style={{ fontSize: '0.85rem', marginBottom: 8 }}>
            <b>Grade {product.grade}</b>: {GRADE_LABEL[product.grade]}
          </div>
          <div style={{ fontSize: '0.85rem', marginBottom: 8 }}>
            Category: {product.category}
          </div>
          <div style={{ fontSize: '0.85rem', marginBottom: 16 }}>
            {soldOut
              ? <span style={{ color: '#EF476F', fontWeight: 600 }}>Sold out</span>
              : <span>In stock: <b style={{ fontFamily: 'JetBrains Mono, monospace' }}>{product.stock}</b></span>
            }
          </div>

          {product.description && (
            <p style={{ fontSize: '0.9rem', color: '#4a6572', marginBottom: 20, lineHeight: 1.5 }}>
              {product.description}
            </p>
          )}

          {!soldOut && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid #cdd8db', background: '#fff', fontSize: '1.1rem' }}
                >−</button>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', minWidth: 24, textAlign: 'center' }}>{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid #cdd8db', background: '#fff', fontSize: '1.1rem' }}
                >+</button>
              </div>
              <button
                onClick={handleAdd}
                style={{
                  background: added ? '#06D6A0' : 'var(--brand-primary)',
                  color: 'var(--brand-ink)', border: 'none', borderRadius: 8,
                  padding: '10px 24px', fontWeight: 700, fontSize: '1rem', transition: 'background 0.2s'
                }}
              >
                {added ? 'Added!' : 'Add to cart'}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
