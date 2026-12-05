import { useState, type FormEvent } from 'react'
import { lookupOrdersByPhone, formatMoney, type Order } from '../api'

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  New:       { bg: '#118AB222', text: '#118AB2' },
  Shipping:  { bg: '#FFC14533', text: '#9a6f00' },
  Completed: { bg: '#06D6A022', text: '#059669' },
  Cancelled: { bg: '#EF476F22', text: '#EF476F' },
}

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(e: FormEvent) {
    e.preventDefault()
    if (!phone.trim()) { setError('Enter your phone number'); return }
    setError(''); setLoading(true)
    try {
      const result = await lookupOrdersByPhone(phone.trim())
      setOrders(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{ padding: 24, maxWidth: 640, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 8 }}>Track your order</h1>
      <p style={{ color: '#5a7a85', marginBottom: 20, fontSize: '0.9rem' }}>
        Enter the phone number you used at checkout.
      </p>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
        <input
          type="tel"
          placeholder="e.g. 0901234567"
          value={phone}
          onChange={e => { setPhone(e.target.value); setError('') }}
          style={{
            flex: 1, padding: '10px 14px', borderRadius: 8,
            border: `1.5px solid ${error ? '#EF476F' : '#cdd8db'}`,
            fontFamily: 'JetBrains Mono, monospace', fontSize: '1rem',
          }}
        />
        <button type="submit" disabled={loading} style={{
          background: 'var(--brand-primary)', color: 'var(--brand-ink)',
          border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 700,
          cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
        }}>
          {loading ? '…' : 'Search'}
        </button>
      </form>

      {error && <p style={{ color: '#EF476F', marginBottom: 16, fontSize: '0.9rem' }}>{error}</p>}

      {orders !== null && (
        orders.length === 0
          ? <p style={{ color: '#5a7a85' }}>No orders found for this phone number.</p>
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {orders.map(o => {
                const sc = STATUS_COLOR[o.status] ?? { bg: '#ccc3', text: '#333' }
                return (
                  <div key={o.id} style={{
                    background: 'var(--panel, #fff)', borderRadius: 12, padding: '18px 20px',
                    boxShadow: '0 2px 8px rgba(7,59,76,.07)',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div>
                        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: '1rem', color: 'var(--brand-primary)' }}>
                          {o.code}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#5a7a85', marginTop: 2 }}>
                          {new Date(o.created_at).toLocaleDateString('vi-VN')}
                        </div>
                      </div>
                      <span style={{
                        background: sc.bg, color: sc.text,
                        borderRadius: 6, padding: '4px 12px', fontWeight: 700, fontSize: '0.82rem',
                      }}>
                        {o.status}
                      </span>
                    </div>

                    <div style={{ marginBottom: 12 }}>
                      {o.lines.map((l, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 4 }}>
                          <span>{l.product_name} × {l.quantity}</span>
                          <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(l.unit_price * l.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ borderTop: '1px solid #e0e9ec', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ color: '#5a7a85' }}>Shipping</span>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {o.shipping_fee === 0
                          ? <span style={{ color: '#06D6A0', fontWeight: 600 }}>Free</span>
                          : formatMoney(o.shipping_fee)
                        }
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1rem', marginTop: 6 }}>
                      <span>Total</span>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(o.total)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )
      )}
    </main>
  )
}
