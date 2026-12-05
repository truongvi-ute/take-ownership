import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { createOrder, formatMoney } from '../api'

const SHIPPING_FEE = 30_000
const FREE_THRESHOLD = 500_000

function validatePhone(v: string) {
  if (!v.trim()) return 'Vui lòng nhập số điện thoại'
  if (!/^0\d{9}$/.test(v.trim())) return '10 số, bắt đầu bằng 0 (vd: 0901234567)'
  return ''
}

function validateEmail(v: string) {
  if (!v.trim()) return 'Vui lòng nhập email'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) return 'Email không hợp lệ'
  return ''
}

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const shipping = subtotal >= FREE_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Vui lòng nhập họ tên'
    const phoneErr = validatePhone(form.phone)
    if (phoneErr) e.phone = phoneErr
    const emailErr = validateEmail(form.email)
    if (emailErr) e.email = emailErr
    if (!form.address.trim()) e.address = 'Vui lòng nhập địa chỉ giao hàng'
    return e
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    if (!items.length) return

    setSubmitting(true)
    setServerError('')
    try {
      const result = await createOrder({
        customer_name: form.name,
        customer_phone: form.phone,
        customer_email: form.email,
        customer_address: form.address,
        lines: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })),
      })
      clear()
      navigate('/confirmation', { state: { order_code: result.order_code, total: result.total } })
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setSubmitting(false)
    }
  }

  const setField = (key: keyof typeof form, val: string) => {
    setForm(f => ({ ...f, [key]: val }))
    setErrors(e => ({ ...e, [key]: '' }))
  }

  if (!items.length) return (
    <main style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: '#5a7a85', marginBottom: 20 }}>Giỏ hàng của bạn đang trống.</p>
        <button onClick={() => navigate('/')}
          style={{
            background: 'linear-gradient(135deg, #06D6A0, #00c48c)',
            color: 'var(--brand-ink)', border: 'none', borderRadius: 10,
            padding: '10px 28px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
          }}>Xem sản phẩm</button>
      </div>
    </main>
  )

  const Field = ({ fkey, label, type = 'text', hint }: {
    fkey: keyof typeof form; label: string; type?: string; hint?: string
  }) => {
    const hasErr = !!errors[fkey]
    return (
      <div style={{ marginBottom: 20 }}>
        <label style={{
          display: 'block', fontWeight: 700, marginBottom: 6,
          fontSize: '0.88rem', color: 'var(--brand-ink)',
        }} htmlFor={fkey}>{label}</label>
        <input
          id={fkey} type={type} value={form[fkey]}
          onChange={e => setField(fkey, e.target.value)}
          style={{
            width: '100%', padding: '12px 14px', borderRadius: 10,
            border: `2px solid ${hasErr ? '#EF476F' : '#e0e9ec'}`,
            fontFamily: 'inherit', boxSizing: 'border-box', fontSize: '0.95rem',
            transition: 'border-color .15s, box-shadow .15s',
            background: hasErr ? '#FFF5F7' : 'var(--panel)',
            color: 'var(--brand-ink)',
          }}
          onFocus={e => {
            if (!hasErr) {
              e.target.style.borderColor = '#06D6A0'
              e.target.style.boxShadow = '0 0 0 3px rgba(6,214,160,.15)'
            }
          }}
          onBlur={e => {
            if (!hasErr) {
              e.target.style.borderColor = '#e0e9ec'
              e.target.style.boxShadow = 'none'
            }
          }}
        />
        {hasErr
          ? <div style={{ color: '#EF476F', fontSize: '0.8rem', marginTop: 5, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span>⚠</span> {errors[fkey]}
            </div>
          : hint && <div style={{ color: '#5a7a85', fontSize: '0.78rem', marginTop: 5 }}>{hint}</div>
        }
      </div>
    )
  }

  return (
    <main style={{ padding: '32px 24px', maxWidth: 860, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--brand-ink)', letterSpacing: '-0.02em' }}>
          Thanh toán
        </h1>
        <p style={{ color: '#5a7a85', fontSize: '0.88rem', marginTop: 4 }}>
          Điền thông tin để hoàn tất đơn hàng
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
          {/* Left: form */}
          <div style={{
            background: 'var(--panel)',
            borderRadius: 20,
            padding: '28px 28px',
            boxShadow: '0 4px 24px rgba(7,59,76,.08), 0 0 0 1px rgba(7,59,76,.05)',
          }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 22, color: 'var(--brand-ink)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'linear-gradient(135deg, #06D6A0, #00c48c)',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--brand-ink)', fontSize: '0.8rem', fontWeight: 900,
              }}>1</span>
              Thông tin giao hàng
            </h2>

            <Field fkey="name" label="Họ và tên" hint="Tên người nhận hàng" />
            <Field fkey="phone" label="Số điện thoại" type="tel" hint="10 số, bắt đầu bằng 0 · vd: 0901234567" />
            <Field fkey="email" label="Email" type="email" hint="Nhận xác nhận đơn hàng qua email" />
            <Field fkey="address" label="Địa chỉ giao hàng" hint="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố" />

            {serverError && (
              <div style={{
                color: '#EF476F', background: '#FFF0F3', border: '1.5px solid #EF476F33',
                borderRadius: 10, padding: '12px 16px', marginBottom: 4, fontSize: '0.88rem',
                display: 'flex', gap: 8, alignItems: 'center',
              }}>
                <span style={{ fontSize: 18 }}>⚠️</span> {serverError}
              </div>
            )}
          </div>

          {/* Right: order summary */}
          <div style={{ position: 'sticky', top: 20 }}>
            <div style={{
              background: 'var(--panel)',
              borderRadius: 20,
              boxShadow: '0 8px 40px rgba(7,59,76,.12), 0 0 0 1px rgba(7,59,76,.05)',
              overflow: 'hidden',
              marginBottom: 14,
            }}>
              <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid rgba(7,59,76,.07)',
                fontWeight: 800, fontSize: '0.9rem', color: 'var(--brand-ink)',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <span style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #06D6A0, #00c48c)',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.8rem', fontWeight: 900, color: 'var(--brand-ink)',
                }}>2</span>
                Tóm tắt đơn hàng
              </div>

              {/* Items */}
              <div style={{ padding: '12px 20px', borderBottom: '1px solid rgba(7,59,76,.07)' }}>
                {items.map(({ product: p, quantity }) => (
                  <div key={p.id} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    marginBottom: 10, fontSize: '0.85rem',
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: 'var(--brand-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>
                        {p.name}
                      </div>
                      <div style={{ color: '#5a7a85', fontSize: '0.78rem' }}>x{quantity}</div>
                    </div>
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: 'var(--brand-ink)', flexShrink: 0, marginLeft: 12 }}>
                      {formatMoney(p.price * quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div style={{ padding: '14px 20px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.88rem', color: '#5a7a85' }}>
                  <span>Tạm tính</span>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: 'var(--brand-ink)' }}>
                    {formatMoney(subtotal)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: '0.88rem', color: '#5a7a85' }}>
                  <span>Phí vận chuyển</span>
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace', fontWeight: 600,
                    color: shipping === 0 ? '#059669' : 'var(--brand-ink)',
                  }}>
                    {shipping === 0 ? '🎉 Miễn phí' : formatMoney(shipping)}
                  </span>
                </div>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                  borderTop: '2px dashed rgba(7,59,76,.1)', paddingTop: 12,
                }}>
                  <span style={{ fontWeight: 800, color: 'var(--brand-ink)' }}>Tổng cộng</span>
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace', fontWeight: 900,
                    fontSize: '1.3rem', color: 'var(--brand-ink)',
                  }}>{formatMoney(total)}</span>
                </div>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={submitting}
              style={{
                width: '100%',
                background: submitting
                  ? '#cdd8db'
                  : 'linear-gradient(135deg, #06D6A0, #00c48c)',
                color: 'var(--brand-ink)', border: 'none', borderRadius: 12,
                padding: '14px', fontWeight: 900, cursor: submitting ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit', fontSize: '1rem',
                boxShadow: submitting ? 'none' : '0 6px 24px rgba(6,214,160,.4)',
                transition: 'all .2s ease',
                letterSpacing: '-0.01em',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
              onMouseEnter={e => {
                if (!submitting) {
                  const b = e.currentTarget as HTMLButtonElement
                  b.style.transform = 'translateY(-2px)'
                  b.style.boxShadow = '0 10px 32px rgba(6,214,160,.5)'
                }
              }}
              onMouseLeave={e => {
                const b = e.currentTarget as HTMLButtonElement
                b.style.transform = ''
                b.style.boxShadow = submitting ? 'none' : '0 6px 24px rgba(6,214,160,.4)'
              }}
            >
              {submitting ? (
                <>
                  <span style={{
                    display: 'inline-block', width: 16, height: 16,
                    border: '2px solid rgba(7,59,76,.3)', borderTopColor: 'var(--brand-ink)',
                    borderRadius: '50%',
                    animation: 'spin 0.7s linear infinite',
                  }} />
                  Đang xử lý…
                </>
              ) : '🛍️ Đặt hàng ngay'}
            </button>

            <p style={{ textAlign: 'center', color: '#5a7a85', fontSize: '0.78rem', marginTop: 10 }}>
              🔒 Thông tin được bảo mật tuyệt đối
            </p>
          </div>
        </div>
      </form>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </main>
  )
}
