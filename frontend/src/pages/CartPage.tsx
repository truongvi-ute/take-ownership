import { useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { formatMoney } from '../api'

const SHIPPING_FEE = 30_000
const FREE_THRESHOLD = 500_000

export default function CartPage() {
  const { items, update, remove, subtotal } = useCart()
  const navigate = useNavigate()

  const shipping = subtotal >= FREE_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  if (items.length === 0) return (
    <main style={{ padding: 24, maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
      <p style={{ color: '#5a7a85', marginTop: 48 }}>Your cart is empty.</p>
      <button onClick={() => navigate('/')}
        style={{ marginTop: 16, background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
        Browse products
      </button>
    </main>
  )

  return (
    <main style={{ padding: 24, maxWidth: 700, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 20 }}>Cart</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
        {items.map(({ product: p, quantity }) => (
          <div key={p.id} style={{ display: 'flex', gap: 16, alignItems: 'center', background: 'var(--panel, white)', borderRadius: 10, padding: '12px 16px', boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <div style={{ fontSize: '0.85rem', color: '#5a7a85' }}>{formatMoney(p.price)} each</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={() => update(p.id, quantity - 1)}
                style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #cdd8db', background: 'white', cursor: 'pointer' }}>−</button>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', minWidth: 20, textAlign: 'center' }}>{quantity}</span>
              <button onClick={() => update(p.id, Math.min(p.stock, quantity + 1))}
                style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid #cdd8db', background: 'white', cursor: 'pointer' }}>+</button>
            </div>
            <div style={{ minWidth: 100, textAlign: 'right', fontWeight: 600 }}>{formatMoney(p.price * quantity)}</div>
            <button onClick={() => remove(p.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF476F', fontSize: '1.1rem' }}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ background: 'var(--panel, white)', borderRadius: 10, padding: '16px 20px', boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span>Subtotal</span><span>{formatMoney(subtotal)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: shipping === 0 ? '#06D6A0' : '#5a7a85' }}>
          <span>Shipping</span><span>{shipping === 0 ? 'Free' : formatMoney(shipping)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', borderTop: '1px solid #e0e9ec', paddingTop: 12 }}>
          <span>Total</span><span>{formatMoney(total)}</span>
        </div>
        <button onClick={() => navigate('/checkout')}
          style={{ marginTop: 16, width: '100%', background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 8, padding: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}>
          Proceed to checkout
        </button>
      </div>
    </main>
  )
}
