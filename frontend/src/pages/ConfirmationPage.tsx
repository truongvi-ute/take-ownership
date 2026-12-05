import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { formatMoney } from '../api'

export default function ConfirmationPage() {
  const { state } = useLocation() as { state: { order_code: string; total: number } | null }
  const navigate = useNavigate()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // stagger the reveal for a satisfying entry
    const t = setTimeout(() => setVisible(true), 60)
    return () => clearTimeout(t)
  }, [])

  if (!state?.order_code) {
    return (
      <main style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#5a7a85', marginBottom: 20 }}>Không tìm thấy đơn hàng.</p>
          <button onClick={() => navigate('/')}
            style={{
              background: 'linear-gradient(135deg, #06D6A0, #00c48c)',
              color: 'var(--brand-ink)', border: 'none', borderRadius: 10,
              padding: '10px 28px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
            }}>Về trang chủ</button>
        </div>
      </main>
    )
  }

  return (
    <main style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
      background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(6,214,160,.08) 0%, transparent 70%)',
    }}>
      <div style={{
        maxWidth: 480, width: '100%',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(24px) scale(0.97)',
        transition: 'opacity .5s ease, transform .5s cubic-bezier(.34,1.56,.64,1)',
      }}>
        {/* Success card */}
        <div style={{
          background: 'var(--panel)',
          borderRadius: 24,
          boxShadow: '0 24px 80px rgba(7,59,76,.14), 0 0 0 1px rgba(7,59,76,.05)',
          overflow: 'hidden',
          textAlign: 'center',
        }}>
          {/* Top band */}
          <div style={{
            background: 'linear-gradient(135deg, #06D6A0, #00c48c)',
            padding: '36px 32px 44px',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Background rings */}
            {[180, 240, 300].map((size, i) => (
              <div key={i} style={{
                position: 'absolute', top: '50%', left: '50%',
                transform: `translate(-50%, -50%)`,
                width: size, height: size,
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,.12)',
                pointerEvents: 'none',
              }} />
            ))}

            {/* Checkmark */}
            <div style={{
              width: 80, height: 80, margin: '0 auto 16px',
              background: 'rgba(255,255,255,.25)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 40,
              boxShadow: '0 8px 32px rgba(0,0,0,.12), inset 0 1px 0 rgba(255,255,255,.4)',
              backdropFilter: 'blur(8px)',
              transform: visible ? 'scale(1) rotate(0deg)' : 'scale(0.5) rotate(-20deg)',
              transition: 'transform .6s cubic-bezier(.34,1.56,.64,1) .2s',
            }}>✓</div>

            <h1 style={{
              color: 'var(--brand-ink)', fontWeight: 900, fontSize: '1.4rem',
              marginBottom: 6, letterSpacing: '-0.02em',
            }}>Đặt hàng thành công!</h1>
            <p style={{ color: 'rgba(7,59,76,.7)', fontSize: '0.9rem' }}>
              Chúng tôi sẽ liên hệ để sắp xếp giao hàng.
            </p>
          </div>

          {/* Body */}
          <div style={{ padding: '28px 32px 32px' }}>
            {/* Order code */}
            <div style={{
              background: 'var(--bg)',
              borderRadius: 14,
              padding: '18px 24px',
              marginBottom: 20,
              border: '2px dashed rgba(7,59,76,.1)',
              position: 'relative',
            }}>
              <div style={{ fontSize: '0.78rem', color: '#5a7a85', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Mã đơn hàng
              </div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace', fontWeight: 900,
                fontSize: '1.5rem', letterSpacing: '0.08em', color: 'var(--brand-ink)',
              }}>
                {state.order_code}
              </div>
            </div>

            {/* Total */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '14px 0',
              borderTop: '1px solid rgba(7,59,76,.07)',
              borderBottom: '1px solid rgba(7,59,76,.07)',
              marginBottom: 24,
            }}>
              <span style={{ color: '#5a7a85', fontSize: '0.9rem', fontWeight: 600 }}>Tổng thanh toán</span>
              <span style={{
                fontFamily: 'JetBrains Mono, monospace', fontWeight: 900,
                fontSize: '1.3rem', color: 'var(--brand-ink)',
              }}>{formatMoney(state.total)}</span>
            </div>

            {/* Steps */}
            <div style={{ marginBottom: 28, textAlign: 'left' }}>
              {[
                { icon: '📱', text: 'Nhân viên sẽ gọi xác nhận trong 24 giờ' },
                { icon: '📦', text: 'Đóng gói và giao trong 2–3 ngày làm việc' },
                { icon: '🔧', text: 'Bảo hành 30 ngày cho mọi sản phẩm' },
              ].map((s, i) => (
                <div key={i} style={{
                  display: 'flex', gap: 12, alignItems: 'flex-start',
                  marginBottom: i < 2 ? 12 : 0,
                  opacity: visible ? 1 : 0,
                  transform: visible ? 'translateX(0)' : 'translateX(-12px)',
                  transition: `opacity .4s ease ${.3 + i * .1}s, transform .4s ease ${.3 + i * .1}s`,
                }}>
                  <span style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(6,214,160,.15), rgba(6,214,160,.05))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 15, flexShrink: 0, border: '1px solid rgba(6,214,160,.2)',
                  }}>{s.icon}</span>
                  <span style={{ color: '#4a6572', fontSize: '0.88rem', lineHeight: 1.5, paddingTop: 6 }}>{s.text}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <button onClick={() => navigate('/')}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #06D6A0, #00c48c)',
                color: 'var(--brand-ink)', border: 'none', borderRadius: 12,
                padding: '13px', fontWeight: 900, cursor: 'pointer',
                fontFamily: 'inherit', fontSize: '1rem',
                boxShadow: '0 6px 24px rgba(6,214,160,.4)',
                transition: 'transform .15s, box-shadow .15s',
                letterSpacing: '-0.01em',
              }}
              onMouseEnter={e => {
                const b = e.currentTarget as HTMLButtonElement
                b.style.transform = 'translateY(-2px)'
                b.style.boxShadow = '0 10px 32px rgba(6,214,160,.5)'
              }}
              onMouseLeave={e => {
                const b = e.currentTarget as HTMLButtonElement
                b.style.transform = ''; b.style.boxShadow = '0 6px 24px rgba(6,214,160,.4)'
              }}
            >
              Tiếp tục mua sắm
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
