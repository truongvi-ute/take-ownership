import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, formatMoney, imageUrl, GRADE_LABEL, GRADE_COLOR, type Product } from '../api'
import { useCart } from '../hooks/useCart'
import GradeBadge from '../components/GradeBadge'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { add } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (id) getProduct(id).then(setProduct)
  }, [id])

  if (!product) return <div style={{ padding: 24 }}>Loading...</div>

  const soldOut = product.stock === 0

  const handleAdd = () => {
    add(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#118AB2', marginBottom: 16 }}>← Back</button>
      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
        <div style={{ flex: '0 0 360px' }}>
          {imageUrl(product.image)
            ? <img src={imageUrl(product.image)!} alt={product.name} style={{ width: '100%', borderRadius: 12, objectFit: 'cover', maxHeight: 320 }} />
            : <div style={{ width: '100%', height: 280, background: '#e0e9ec', borderRadius: 12 }} />
          }
        </div>
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ marginBottom: 8 }}><GradeBadge grade={product.grade} /></div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>{product.name}</h1>

          {product.battery !== null && (
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: '0.85rem', color: '#5a7a85' }}>Battery: </span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>{product.battery}%</span>
              <div style={{ marginTop: 4, height: 6, background: '#e0e9ec', borderRadius: 3, maxWidth: 200 }}>
                <div style={{ height: '100%', width: `${product.battery}%`, background: GRADE_COLOR[product.grade] || '#06D6A0', borderRadius: 3 }} />
              </div>
            </div>
          )}

          <div style={{ marginBottom: 8, fontSize: '0.85rem', color: '#5a7a85' }}>
            Condition: <b>{GRADE_LABEL[product.grade]}</b> — {
              product.grade === 'A' ? 'No visible wear.' :
              product.grade === 'B' ? 'Minor cosmetic wear only.' :
              product.grade === 'C' ? 'Visible scratches or dents.' :
              'For parts or repair only.'
            }
          </div>

          {product.description && <p style={{ color: '#073B4C', marginBottom: 16, lineHeight: 1.6 }}>{product.description}</p>}

          <div style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>{formatMoney(product.price)}</div>

          <div style={{ marginBottom: 16, fontSize: '0.85rem', color: soldOut ? '#EF476F' : '#5a7a85' }}>
            {soldOut ? 'Sold out' : `${product.stock} in stock`}
          </div>

          {!soldOut && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))}
                  style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid #cdd8db', background: 'white', cursor: 'pointer', fontSize: '1.1rem' }}>−</button>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, minWidth: 24, textAlign: 'center' }}>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid #cdd8db', background: 'white', cursor: 'pointer', fontSize: '1.1rem' }}>+</button>
              </div>
              <button onClick={handleAdd}
                style={{ background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}>
                {added ? 'Added ✓' : 'Add to cart'}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
