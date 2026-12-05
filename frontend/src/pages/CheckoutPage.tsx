import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { createOrder, formatMoney } from '../api'

const SHIPPING_FEE = 30_000
const FREE_THRESHOLD = 500_000

function validatePhone(v: string) {
  if (!v.trim()) return 'Phone is required'
  if (!/^0\d{9}$/.test(v.trim())) return 'Must be 10 digits starting with 0'
  return ''
}

function validateEmail(v: string) {
  if (!v.trim()) return 'Email is required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) return 'Invalid email address'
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

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    const phoneErr = validatePhone(form.phone)
    if (phoneErr) e.phone = phoneErr
    const emailErr = validateEmail(form.email)
    if (emailErr) e.email = emailErr
    if (!form.address.trim()) e.address = 'Address is required'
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
      setServerError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const setField = (key: keyof typeof form, val: string) => {
    setForm(f => ({ ...f, [key]: val }))
    setErrors(e => ({ ...e, [key]: '' }))
  }

  if (!items.length) return (
    <main style={{ padding: 24, maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
      <p style={{ color: '#5a7a85', marginTop: 48 }}>Your cart is empty.</p>
    </main>
  )

  const field = (key: keyof typeof form, label: string, type = 'text', hint?: string) => (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.9rem' }}
        htmlFor={key}>{label}</label>
      <input
        id={key}
        type={type}
        value={form[key]}
        onChange={e => setField(key, e.target.value)}
        style={{
          width: '100%', padding: '10px 12px', borderRadius: 8,
          border: `1.5px solid ${errors[key] ? '#EF476F' : '#cdd8db'}`,
          fontFamily: 'inherit', boxSizing: 'border-box', fontSize: '0.95rem',
          outline: 'none', transition: 'border-color 0.15s',
        }}
        onFocus={e => { if (!errors[key]) e.target.style.borderColor = '#06D6A0' }}
        onBlur={e => { if (!errors[key]) e.target.style.borderColor = '#cdd8db' }}
      />
      {errors[key]
        ? <div style={{ color: '#EF476F', fontSize: '0.8rem', marginTop: 4 }}>{errors[key]}</div>
        : hint && <div style={{ color: '#5a7a85', fontSize: '0.78rem', marginTop: 3 }}>{hint}</div>
      }
    </div>
  )

  return (
    <main style={{ padding: 24, maxWidth: 520, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 24 }}>Checkout</h1>
      <form onSubmit={handleSubmit} noValidate>
        {field('name', 'Full name')}
        {field('phone', 'Phone number', 'tel', 'e.g. 0901234567 — 10 digits starting with 0')}
        {field('email', 'Email', 'email', 'e.g. name@domain.com')}
        {field('address', 'Delivery address')}

        <div style={{ background: 'var(--panel, #fff)', borderRadius: 12, padding: '16px 18px', marginBottom: 20, boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
            <span style={{ color: '#5a7a85' }}>Subtotal</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.9rem' }}>
            <span style={{ color: '#5a7a85' }}>Shipping</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', color: shipping === 0 ? '#06D6A0' : undefined, fontWeight: shipping === 0 ? 600 : undefined }}>
              {shipping === 0 ? 'Free' : formatMoney(shipping)}
            </span>
          </div>
          {subtotal < FREE_THRESHOLD && (
            <div style={{ fontSize: '0.78rem', color: '#5a7a85', marginBottom: 10 }}>
              Add {formatMoney(FREE_THRESHOLD - subtotal)} more for free shipping
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', borderTop: '1px solid #e0e9ec', paddingTop: 10 }}>
            <span>Total</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(subtotal + shipping)}</span>
          </div>
        </div>

        {serverError && (
          <div style={{ color: '#EF476F', marginBottom: 14, fontSize: '0.9rem', background: '#EF476F11', borderRadius: 8, padding: '10px 14px' }}>
            {serverError}
          </div>
        )}

        <button type="submit" disabled={submitting}
          style={{
            width: '100%', background: '#06D6A0', color: '#073B4C', border: 'none',
            borderRadius: 10, padding: '13px', fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit', fontSize: '1rem', opacity: submitting ? 0.7 : 1,
            transition: 'opacity 0.15s',
          }}>
          {submitting ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </main>
  )
}
