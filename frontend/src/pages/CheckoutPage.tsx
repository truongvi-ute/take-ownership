import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { createOrder, formatMoney } from '../api'

const SHIPPING_FEE = 30_000
const FREE_THRESHOLD = 500_000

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
    if (!form.phone.trim()) e.phone = 'Phone is required'
    if (!form.email.trim()) e.email = 'Email is required'
    if (!form.address.trim()) e.address = 'Address is required'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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

  if (!items.length) return (
    <main style={{ padding: 24, maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
      <p style={{ color: '#5a7a85', marginTop: 48 }}>Your cart is empty.</p>
    </main>
  )

  const field = (key: keyof typeof form, label: string, type = 'text') => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(er => ({ ...er, [key]: '' })) }}
        style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: `1px solid ${errors[key] ? '#EF476F' : '#cdd8db'}`, fontFamily: 'inherit', boxSizing: 'border-box' }}
      />
      {errors[key] && <div style={{ color: '#EF476F', fontSize: '0.8rem', marginTop: 4 }}>{errors[key]}</div>}
    </div>
  )

  return (
    <main style={{ padding: 24, maxWidth: 500, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 20 }}>Checkout</h1>
      <form onSubmit={handleSubmit}>
        {field('name', 'Full name')}
        {field('phone', 'Phone number', 'tel')}
        {field('email', 'Email', 'email')}
        {field('address', 'Delivery address')}

        <div style={{ background: 'var(--panel, white)', borderRadius: 10, padding: '14px 16px', marginBottom: 20, fontSize: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span>Subtotal</span><span>{formatMoney(subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: shipping === 0 ? '#06D6A0' : '#5a7a85' }}>
            <span>Shipping</span><span>{shipping === 0 ? 'Free' : formatMoney(shipping)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, borderTop: '1px solid #e0e9ec', paddingTop: 8 }}>
            <span>Total</span><span>{formatMoney(subtotal + shipping)}</span>
          </div>
        </div>

        {serverError && <div style={{ color: '#EF476F', marginBottom: 12, fontSize: '0.9rem' }}>{serverError}</div>}

        <button type="submit" disabled={submitting}
          style={{ width: '100%', background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 8, padding: 12, fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer', fontFamily: 'inherit', fontSize: '1rem', opacity: submitting ? 0.7 : 1 }}>
          {submitting ? 'Placing order...' : 'Place order'}
        </button>
      </form>
    </main>
  )
}
