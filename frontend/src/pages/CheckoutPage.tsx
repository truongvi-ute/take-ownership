import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { createOrder, formatMoney } from '../api'

const FREE = 500_000, SHIP = 30_000

const validators: Record<string, (v: string) => string> = {
  name:    v => v.trim() ? '' : 'Vui lòng nhập họ tên',
  phone:   v => /^0\d{9}$/.test(v.trim()) ? '' : '10 số, bắt đầu bằng 0',
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Email không hợp lệ',
  address: v => v.trim() ? '' : 'Vui lòng nhập địa chỉ',
}

/* ── FloatField: 2026 floating label pattern ── */
function FloatField({ id, label, type = 'text', hint, error, value, onChange }: {
  id: string; label: string; type?: string; hint?: string; error?: string
  value: string; onChange: (v: string) => void
}) {
  const [focused, setFocused] = useState(false)
  const lifted = focused || value.length > 0
  const hasErr = !!error

  return (
    <div style={{ position: 'relative', marginBottom: 24 }}>
      {/* Input */}
      <input
        id={id} type={type} value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder=" "   /* space placeholder so :placeholder-shown works */
        style={{
          width: '100%', height: 52,
          padding: lifted ? '20px 14px 6px' : '14px 14px',
          borderRadius: 10,
          border: `1.5px solid ${hasErr ? 'var(--red)' : focused ? 'var(--green)' : 'var(--line)'}`,
          fontSize: 14, fontFamily: 'inherit',
          background: hasErr ? 'rgba(232,68,90,.03)' : 'var(--bg)',
          outline: 'none',
          boxSizing: 'border-box',
          transition: 'border-color .15s, padding .15s, background .15s',
          boxShadow: focused ? (hasErr ? '0 0 0 3px rgba(232,68,90,.12)' : '0 0 0 3px rgba(5,201,143,.13)') : 'none',
        }}
      />
      {/* Floating label */}
      <label htmlFor={id} style={{
        position: 'absolute',
        left: 14,
        top: lifted ? 8 : 16,
        fontSize: lifted ? 10 : 14,
        fontWeight: lifted ? 600 : 400,
        color: hasErr ? 'var(--red)' : focused ? 'var(--green)' : 'var(--ink3)',
        letterSpacing: lifted ? '.04em' : '0',
        textTransform: lifted ? 'uppercase' : 'none',
        pointerEvents: 'none',
        transition: 'top .15s var(--spring), font-size .15s, color .15s, font-weight .15s',
      }}>{label}</label>
      {/* Hint / error */}
      {hasErr
        ? <p style={{ fontSize: 11, color: 'var(--red)', marginTop: 5 }}>{error}</p>
        : hint && !lifted && <p style={{ fontSize: 11, color: 'var(--ink3)', marginTop: 5 }}>{hint}</p>
      }
    </div>
  )
}

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' })
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [srvErr, setSrvErr] = useState('')

  const shipping = subtotal >= FREE ? 0 : SHIP
  const total    = subtotal + shipping

  if (!items.length) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <p style={{ color: 'var(--ink2)' }}>Giỏ hàng trống.</p>
    </div>
  )

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const newErrs: Record<string, string> = {}
    for (const k of Object.keys(validators)) {
      const msg = validators[k](form[k as keyof typeof form])
      if (msg) newErrs[k] = msg
    }
    if (Object.keys(newErrs).length) { setErrs(newErrs); return }
    setBusy(true); setSrvErr('')
    try {
      const r = await createOrder({ customer_name: form.name, customer_phone: form.phone, customer_email: form.email, customer_address: form.address, lines: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })) })
      clear()
      navigate('/confirmation', { state: { order_code: r.order_code, total: r.total } })
    } catch (err) {
      setSrvErr(err instanceof Error ? err.message : 'Có lỗi xảy ra')
    } finally { setBusy(false) }
  }

  const setF = (k: keyof typeof form, v: string) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrs(e => ({ ...e, [k]: '' }))
  }

  return (
    <main style={{ maxWidth: 1040, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontWeight: 800, fontSize: 28, letterSpacing: '-.025em', color: 'var(--ink)', marginBottom: 4 }}>Thanh toán</h1>
        <p style={{ fontSize: 13, color: 'var(--ink2)' }}>Điền thông tin giao hàng bên dưới</p>
      </div>

      <form onSubmit={submit} noValidate>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>

          {/* ── Form — floating labels ── */}
          <div style={{ background: 'var(--surface)', borderRadius: 16, border: '1px solid var(--line)', padding: 28 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 24 }}>Thông tin nhận hàng</p>

            <FloatField id="name"    label="Họ và tên"           value={form.name}    onChange={v => setF('name', v)}    error={errs.name} />
            <FloatField id="phone"   label="Số điện thoại"       value={form.phone}   onChange={v => setF('phone', v)}   error={errs.phone}   hint="10 số, bắt đầu bằng 0 · vd: 0901234567" type="tel" />
            <FloatField id="email"   label="Email"               value={form.email}   onChange={v => setF('email', v)}   error={errs.email}   hint="Nhận xác nhận đơn hàng" type="email" />
            <FloatField id="address" label="Địa chỉ giao hàng"  value={form.address} onChange={v => setF('address', v)} error={errs.address} hint="Số nhà, đường, phường, quận, tỉnh/thành" />

            {srvErr && (
              <div style={{ background: 'var(--red-bg)', border: '1px solid rgba(232,68,90,.2)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--red)' }}>
                {srvErr}
              </div>
            )}
          </div>

          {/* ── Summary — sticky ── */}
          <div style={{ position: 'sticky', top: 76 }}>
            <div style={{ background: 'var(--surface)', borderRadius: 16, border: '1px solid var(--line)', overflow: 'hidden', marginBottom: 12 }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--line)' }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink2)', textTransform: 'uppercase', letterSpacing: '.07em' }}>Đơn hàng · {items.length} sp</p>
              </div>
              <div style={{ padding: '12px 18px' }}>
                {items.map(({ product: p, quantity }) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 8, gap: 8 }}>
                    <span style={{ color: 'var(--ink)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                    <span style={{ color: 'var(--ink2)', flexShrink: 0 }}>×{quantity}</span>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, flexShrink: 0 }}>{formatMoney(p.price * quantity)}</span>
                  </div>
                ))}
              </div>
              <div style={{ padding: '12px 18px', borderTop: '1px solid var(--line)', background: 'var(--lift)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink2)', marginBottom: 8 }}>
                  <span>Vận chuyển</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: shipping === 0 ? 'var(--grade-A-c)' : 'var(--ink)' }}>
                    {shipping === 0 ? 'Miễn phí' : formatMoney(shipping)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>Tổng cộng</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 20, color: 'var(--ink)', letterSpacing: '-.02em' }}>{formatMoney(total)}</span>
                </div>
              </div>
            </div>

            <button type="submit" disabled={busy} style={{
              width: '100%', height: 48, borderRadius: 10, border: 'none',
              background: busy ? 'var(--line)' : 'var(--green)',
              color: busy ? 'var(--ink2)' : 'var(--ink)',
              fontWeight: 700, fontSize: 14, cursor: busy ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', boxShadow: busy ? 'none' : 'var(--z-green)',
              transition: 'all .2s var(--spring)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
              onMouseEnter={e => { if (!busy) { const el = e.currentTarget as HTMLElement; el.style.transform = 'translateY(-2px)'; el.style.boxShadow = 'var(--z-green2)' } }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = ''; el.style.boxShadow = busy ? 'none' : 'var(--z-green)' }}
            >
              {busy
                ? <><span style={{ width: 14, height: 14, border: '2px solid rgba(10,46,58,.3)', borderTopColor: 'var(--ink)', borderRadius: '50%', animation: 'spin .6s linear infinite', display: 'inline-block' }} /> Đang xử lý…</>
                : '🛍 Đặt hàng ngay'
              }
            </button>
            <p style={{ fontSize: 11, color: 'var(--ink3)', textAlign: 'center', marginTop: 8 }}>🔒 Thông tin được bảo mật</p>
          </div>
        </div>
      </form>
    </main>
  )
}
