import { useLocation, Link } from 'react-router-dom'
import { formatMoney } from '../api'

export default function ConfirmationPage() {
  const { state } = useLocation() as { state: { code: string; total: number; shipping_fee: number } | null }

  if (!state?.code) {
    return (
      <main style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ color: '#5a7a85', marginBottom: 16 }}>No order found.</p>
        <Link to="/" style={{ color: 'var(--brand-info)' }}>← Back to store</Link>
      </main>
    )
  }

  return (
    <main style={{ padding: 24, maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
      <div style={{ fontSize: '3rem', marginBottom: 12 }}>✓</div>
      <h1 style={{ fontSize: '1.4rem', marginBottom: 8 }}>Order placed!</h1>
      <div style={{ background: 'var(--panel)', borderRadius: 12, padding: '20px 24px', marginBottom: 20, boxShadow: '0 2px 8px rgba(7,59,76,.07)' }}>
        <div style={{ fontSize: '0.85rem', color: '#5a7a85', marginBottom: 4 }}>Order code</div>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.3rem', fontWeight: 700, color: 'var(--brand-primary)', marginBottom: 16 }}>
          {state.code}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 6 }}>
          <span>Shipping</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {state.shipping_fee === 0 ? <span style={{ color: '#06D6A0', fontWeight: 600 }}>Free</span> : formatMoney(state.shipping_fee)}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, borderTop: '1px solid #e0e9ec', paddingTop: 8 }}>
          <span>Total</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(state.total)}</span>
        </div>
      </div>
      <p style={{ color: '#5a7a85', fontSize: '0.9rem', marginBottom: 20 }}>
        We'll contact you at the phone number you provided to confirm delivery.
      </p>
      <Link to="/" style={{
        background: 'var(--brand-primary)', color: 'var(--brand-ink)',
        borderRadius: 8, padding: '10px 28px', fontWeight: 700, display: 'inline-block'
      }}>
        Back to store
      </Link>
    </main>
  )
}
