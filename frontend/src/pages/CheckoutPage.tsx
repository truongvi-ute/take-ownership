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

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart()
  const navigate = useNavigate()
  const [form, setForm]       = useState({ name: '', phone: '', email: '', address: '' })
  const [errs, setErrs]       = useState<Record<string, string>>({})
  const [busy, setBusy]       = useState(false)
  const [serverErr, setSrvErr] = useState('')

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

  const setF = (k: keyof typeof form, v: string) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const Field = ({ fk, label, type = 'text', hint }: { fk: keyof typeof form; label: string; type?: string; hint?: string }) => {
    const err = errs[fk]
    return (
      <div style={{ marginBottom: 'var(--s18)' }}>
        <label style={{ display: 'block', fontSize: 'var(--f12)', fontWeight: 600, color: 'var(--ink2)', marginBottom: 'var(--s6)', letterSpacing: '0.02em' }} htmlFor={fk}>{label}</label>
        <input id={fk} type={type} value={form[fk]} onChange={e => setF(fk, e.target.value)}
          style={{
            width: '100%', padding: 'var(--s10) var(--s12)', borderRadius: 'var(--r8)',
            border: `1px solid ${err ? 'var(--red)' : 'var(--line)'}`,
            fontSize: 'var(--f14)', background: err ? 'rgba(232,68,90,.04)' : 'var(--bg)',
            outline: 'none', boxSizing: 'border-box', transition: `border-color var(--fast)`,
          }}
          onFocus={e => { if (!errs[fk]) { e.target.style.borderColor = 'var(--green)'; e.target.style.boxShadow = '0 0 0 3px rgba(5,201,143,.13)' } }}
          onBlur={e => { if (!errs[fk]) { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none' } }}
        />
        {err
          ? <p style={{ fontSize: 'var(--f11)', color: 'var(--red)', marginTop: 'var(--s4)' }}>{err}</p>
          : hint && <p style={{ fontSize: 'var(--f11)', color: 'var(--ink3)', marginTop: 'var(--s4)' }}>{hint}</p>
        }
      </div>
    )
  }

  return (
    <main style={{ maxWidth: 1040, margin: '0 auto', padding: 'var(--s32) var(--s24)' }}>
      <h1 style={{ fontWeight: 800, fontSize: 'var(--f24)', letterSpacing: '-0.02em', color: 'var(--ink)', marginBottom: 'var(--s6)' }}>Thanh toán</h1>
      <p style={{ fontSize: 'var(--f13)', color: 'var(--ink2)', marginBottom: 'var(--s28)' }}>Điền thông tin giao hàng</p>

      <form onSubmit={submit} noValidate>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 'var(--s24)', alignItems: 'start' }}>

          {/* ── Form — left, the user's work ── */}
          <div style={{ background: 'var(--surface)', borderRadius: 'var(--r16)', border: '1px solid var(--line)', padding: 'var(--s24)' }}>
            <p style={{ fontSize: 'var(--f12)', fontWeight: 700, color: 'var(--ink2)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 'var(--s20)' }}>Thông tin nhận hàng</p>
            <Field fk="name"    label="Họ và tên" />
            <Field fk="phone"   label="Số điện thoại" type="tel" hint="10 số, bắt đầu bằng 0 · vd: 0901234567" />
            <Field fk="email"   label="Email" type="email" hint="Nhận xác nhận đơn hàng" />
            <Field fk="address" label="Địa chỉ giao hàng" hint="Số nhà, đường, phường, quận, tỉnh/thành" />
            {serverErr && (
              <div style={{ background: 'var(--red-bg)', border: '1px solid rgba(232,68,90,.25)', borderRadius: 'var(--r8)', padding: 'var(--s10) var(--s14)', fontSize: 'var(--f13)', color: 'var(--red)', marginTop: 'var(--s4)' }}>
                {serverErr}
              </div>
            )}
          </div>

          {/* ── Summary — right, preview ── */}
          <div style={{ position: 'sticky', top: 76 }}>
            <div style={{ background: 'var(--surface)', borderRadius: 'var(--r16)', border: '1px solid var(--line)', overflow: 'hidden', marginBottom: 'var(--s12)' }}>
              <div style={{ padding: 'var(--s14) var(--s18)', borderBottom: '1px solid var(--line)' }}>
                <p style={{ fontSize: 'var(--f12)', fontWeight: 700, color: 'var(--ink2)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Đơn hàng</p>
              </div>
              <div style={{ padding: 'var(--s12) var(--s18)' }}>
                {items.map(({ product: p, quantity }) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--f12)', marginBottom: 'var(--s8)', gap: 'var(--s8)' }}>
                    <span style={{ color: 'var(--ink)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                    <span style={{ color: 'var(--ink2)', flexShrink: 0 }}>×{quantity}</span>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, flexShrink: 0 }}>{formatMoney(p.price * quantity)}</span>
                  </div>
                ))}
              </div>
              <div style={{ padding: 'var(--s12) var(--s18)', borderTop: '1px solid var(--line)', background: 'var(--lift)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--f12)', color: 'var(--ink2)', marginBottom: 'var(--s8)' }}>
                  <span>Vận chuyển</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: shipping === 0 ? 'var(--grade-A-c)' : 'var(--ink)' }}>
                    {shipping === 0 ? 'Miễn phí' : formatMoney(shipping)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 700, fontSize: 'var(--f14)', color: 'var(--ink)' }}>Tổng cộng</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 'var(--f20)', color: 'var(--ink)', letterSpacing: '-0.02em' }}>{formatMoney(total)}</span>
                </div>
              </div>
            </div>

            {/* THE CTA */}
            <button type="submit" disabled={busy} style={{
              width: '100%', height: 48, borderRadius: 'var(--r10)', border: 'none',
              background: busy ? 'var(--line)' : 'var(--green)',
              color: busy ? 'var(--ink2)' : 'var(--ink)',
              fontWeight: 700, fontSize: 'var(--f14)', cursor: busy ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', boxShadow: busy ? 'none' : 'var(--z-green)',
              transition: `all var(--mid) var(--spring)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--s8)',
            }}>
              {busy
                ? <><span style={{ width: 14, height: 14, border: '2px solid rgba(10,46,58,.3)', borderTopColor: 'var(--ink)', borderRadius: '50%', animation: 'spin .6s linear infinite', display: 'inline-block' }} />Đang xử lý…</>
                : '🛍 Đặt hàng ngay'
              }
            </button>
            <p style={{ fontSize: 'var(--f11)', color: 'var(--ink3)', textAlign: 'center', marginTop: 'var(--s8)' }}>🔒 Thông tin được bảo mật</p>
          </div>
        </div>
      </form>
    </main>
  )
}
