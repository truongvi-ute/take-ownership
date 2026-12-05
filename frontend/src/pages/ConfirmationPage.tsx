import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { formatMoney } from '../api'

export default function ConfirmationPage() {
  const { state } = useLocation() as { state: { order_code: string; total: number } | null }
  const navigate  = useNavigate()
  const [show, setShow] = useState(false)
  useEffect(() => { const t = setTimeout(() => setShow(true), 60); return () => clearTimeout(t) }, [])

  if (!state?.order_code) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--ink2)', marginBottom: 'var(--s16)' }}>Không tìm thấy đơn hàng.</p>
        <button onClick={() => navigate('/')} style={{ height: 36, padding: '0 var(--s20)', borderRadius: 'var(--r8)', border: 'none', background: 'var(--green)', color: 'var(--ink)', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Về trang chủ</button>
      </div>
    </div>
  )

  return (
    /* Full-page green zone — first time green dominates, signals completion */
    <div style={{
      minHeight: 'calc(100vh - 56px)',
      background: 'linear-gradient(160deg, #032018 0%, #054030 50%, #07583e 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'var(--s24)',
    }}>
      <div style={{
        maxWidth: 440, width: '100%',
        opacity: show ? 1 : 0,
        transform: show ? 'none' : 'translateY(16px) scale(.97)',
        transition: 'opacity .5s var(--ease-o), transform .5s var(--ease-o)',
      }}>
        {/* Card — dark glass on green bg */}
        <div style={{
          background: 'rgba(255,255,255,.07)',
          border: '1px solid rgba(255,255,255,.12)',
          borderRadius: 'var(--r24)',
          overflow: 'hidden',
          backdropFilter: 'blur(20px)',
        }}>
          {/* Top — check + headline */}
          <div style={{ padding: 'var(--s40) var(--s32) var(--s32)', textAlign: 'center' }}>
            {/* Check circle */}
            <div style={{
              width: 72, height: 72, borderRadius: '50%', margin: '0 auto var(--s20)',
              background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 40px rgba(5,201,143,.5)',
              transform: show ? 'scale(1)' : 'scale(.6)',
              transition: 'transform .6s .15s var(--spring)',
              animation: show ? 'pop .5s .15s var(--spring) both' : 'none',
            }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path d="M5 14l6.5 6.5L23 8" stroke="#0A2E3A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 style={{ color: '#fff', fontWeight: 800, fontSize: 'var(--f24)', letterSpacing: '-0.02em', marginBottom: 'var(--s8)' }}>Đặt hàng thành công!</h1>
            <p style={{ color: 'rgba(255,255,255,.55)', fontSize: 'var(--f14)' }}>Chúng tôi sẽ liên hệ sắp xếp giao hàng.</p>
          </div>

          {/* Order code — the deliverable */}
          <div style={{ margin: '0 var(--s24) var(--s24)', background: 'rgba(5,201,143,.1)', border: '1px solid rgba(5,201,143,.2)', borderRadius: 'var(--r12)', padding: 'var(--s16) var(--s20)', textAlign: 'center' }}>
            <p style={{ fontSize: 'var(--f11)', color: 'rgba(5,201,143,.7)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 'var(--s8)' }}>Mã đơn hàng</p>
            <p style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 'var(--f28)', letterSpacing: '0.06em', color: 'var(--green)' }}>{state.order_code}</p>
          </div>

          {/* Total */}
          <div style={{ margin: '0 var(--s24) var(--s20)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--s12) 0', borderTop: '1px solid rgba(255,255,255,.08)', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
            <span style={{ color: 'rgba(255,255,255,.55)', fontSize: 'var(--f13)' }}>Tổng thanh toán</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 'var(--f20)', color: '#fff' }}>{formatMoney(state.total)}</span>
          </div>

          {/* Next steps — staggered fade */}
          <div style={{ padding: '0 var(--s24) var(--s24)' }}>
            {[
              { icon: '📱', text: 'Nhân viên gọi xác nhận trong 24 giờ' },
              { icon: '📦', text: 'Giao hàng trong 2–3 ngày làm việc' },
              { icon: '🛡', text: 'Bảo hành 30 ngày kể từ ngày nhận' },
            ].map((s, i) => (
              <div key={i} style={{
                display: 'flex', gap: 'var(--s10)', alignItems: 'flex-start',
                marginBottom: i < 2 ? 'var(--s12)' : 0,
                opacity: show ? 1 : 0,
                transform: show ? 'none' : 'translateX(-8px)',
                transition: `opacity .4s ${.3 + i * .08}s var(--ease-o), transform .4s ${.3 + i * .08}s var(--ease-o)`,
              }}>
                <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{s.icon}</span>
                <p style={{ fontSize: 'var(--f13)', color: 'rgba(255,255,255,.55)', lineHeight: 1.5 }}>{s.text}</p>
              </div>
            ))}
          </div>

          {/* CTA — back to store */}
          <div style={{ padding: '0 var(--s24) var(--s32)' }}>
            <button onClick={() => navigate('/')} style={{
              width: '100%', height: 46, borderRadius: 'var(--r10)', border: 'none',
              background: 'var(--green)', color: 'var(--ink)', fontWeight: 700, fontSize: 'var(--f14)',
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: 'var(--z-green)',
              transition: `transform var(--fast) var(--spring)`,
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = ''}
            >Tiếp tục mua sắm</button>
          </div>
        </div>
      </div>
    </div>
  )
}
