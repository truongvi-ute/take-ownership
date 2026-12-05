import { useLocation, useNavigate } from 'react-router-dom'
import { formatMoney } from '../api'

export default function ConfirmationPage() {
  const { state } = useLocation() as { state: { order_code: string; total: number } | null }
  const navigate = useNavigate()

  if (!state?.order_code) {
    return (
      <main style={{ padding: 24, maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ color: '#5a7a85', marginTop: 48 }}>No order found.</p>
        <button onClick={() => navigate('/')} style={{ marginTop: 16, background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Go home</button>
      </main>
    )
  }

  return (
    <main style={{ padding: 24, maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
      <div style={{ marginTop: 48, background: 'var(--panel, white)', borderRadius: 16, padding: '40px 32px', boxShadow: '0 2px 12px rgba(7,59,76,.08)' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>Order placed</h1>
        <p style={{ color: '#5a7a85', marginBottom: 24 }}>We'll contact you to arrange delivery.</p>

        <div style={{ background: '#f0f4f5', borderRadius: 10, padding: '16px 24px', marginBottom: 24 }}>
          <div style={{ fontSize: '0.8rem', color: '#5a7a85', marginBottom: 4 }}>Order code</div>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: '1.2rem', letterSpacing: 1 }}>{state.order_code}</div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', marginBottom: 28 }}>
          <span>Total paid</span><span>{formatMoney(state.total)}</span>
        </div>

        <button onClick={() => navigate('/')}
          style={{ background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 8, padding: '10px 28px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem' }}>
          Back to store
        </button>
      </div>
    </main>
  )
}
