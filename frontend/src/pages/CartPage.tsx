import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { formatMoney, imageUrl } from '../api'

const FREE_THRESHOLD = 500_000
const FLAT_SHIP = 30_000

export default function CartPage() {
  const { items, update, remove } = useCart()

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const shipping = subtotal >= FREE_THRESHOLD ? 0 : items.length > 0 ? FLAT_SHIP : 0
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <main style={{ padding: 24, maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ marginBottom: 16, color: '#5a7a85' }}>Your cart is empty.</p>
        <Link to="/" style={{ color: 'var(--brand-info)' }}>← Back to store</Link>
      </main>
    )
  }

  return (
    <main style={{ padding: 24, maxWidth: 700, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.3rem', marginBottom: 20 }}>Cart</h1>

      {items.map(item => (
        <div key={item.product.id} style={{
          display: 'flex', gap: 16, alignItems: 'center', background: 'var(--panel)',
          borderRadius: 10, padding: '12px 16px', marginBottom: 12,
          boxShadow: '0 1px 4px rgba(7,59,76,.07)'
        }}>
          {imageUrl(item.product.image)
            ? <img src={imageUrl(item.product.image)!} alt={item.product.name}
                style={{ width: 60, height: 54, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />
            : <div style={{ width: 60, height: 54, background: '#e0e9ec', borderRadius: 6, flexShrink: 0 }} />
          }
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 2 }}>{item.product.name}</div>
            <div style={{ fontSize: '0.85rem', color: '#5a7a85' }}>{formatMoney(item.product.price)} each</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => update(item.product.id, item.quantity - 1)}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #cdd8db', background: '#fff' }}
            >−</button>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
            <button
              onClick={() => update(item.product.id, item.quantity + 1)}
              disabled={item.quantity >= item.product.stock}
              style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #cdd8db', background: '#fff' }}
            >+</button>
          </div>
          <div style={{ fontWeight: 700, minWidth: 90, textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}>
            {formatMoney(item.product.price * item.quantity)}
          </div>
          <button
            onClick={() => remove(item.product.id)}
            style={{ background: 'none', border: 'none', color: '#EF476F', fontSize: '1.1rem', cursor: 'pointer', padding: '0 4px' }}
          >✕</button>
        </div>
      ))}

      <div style={{ background: 'var(--panel)', borderRadius: 10, padding: '16px 20px', marginTop: 8, boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
          <span>Subtotal</span><span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(subtotal)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
          <span>Shipping</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {shipping === 0 ? <span style={{ color: '#06D6A0', fontWeight: 600 }}>Free</span> : formatMoney(shipping)}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', borderTop: '1px solid #e0e9ec', paddingTop: 8 }}>
          <span>Total</span><span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(total)}</span>
        </div>
      </div>

      <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
        <Link to="/checkout" style={{
          background: 'var(--brand-primary)', color: 'var(--brand-ink)',
          borderRadius: 8, padding: '12px 32px', fontWeight: 700, fontSize: '1rem'
        }}>
          Checkout →
        </Link>
      </div>
    </main>
  )
}
