import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { createOrder, formatMoney } from '../api'

const FREE_THRESHOLD = 500_000
const FLAT_SHIP = 30_000

export default function CheckoutPage() {
  const { items, clear } = useCart()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const shipping = subtotal >= FREE_THRESHOLD ? 0 : items.length > 0 ? FLAT_SHIP : 0
  const total = subtotal + shipping

  function validate() {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Name is required'
    if (!phone.trim()) e.phone = 'Phone is required'
    if (!email.trim()) e.email = 'Email is required'
    if (!address.trim()) e.address = 'Address is required'
    return e
  }

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return

    setSubmitting(true)
    setServerError('')
    try {
      const result = await createOrder({
        customer_name: name,
        customer_phone: phone,
        customer_email: email,
        customer_address: address,
        lines: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })),
      })
      clear()
      navigate('/confirmation', { state: { code: result.code, total: result.total, shipping_fee: result.shipping_fee } })
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Order failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return <main style={{ padding: 24, textAlign: 'center', color: '#5a7a85' }}>Cart is empty.</main>
  }

  const field = (label: string, value: string, onChange: (v: string) => void, key: string, type = 'text') => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.9rem' }}
        htmlFor={key}>{label}</label>
      <input
        id={key}
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: '100%', padding: '10px 12px', borderRadius: 8,
          border: errors[key] ? '1px solid #EF476F' : '1px solid #cdd8db',
          fontFamily: 'inherit', fontSize: '0.95rem'
        }}
      />
      {errors[key] && <div style={{ color: '#EF476F', fontSize: '0.8rem', marginTop: 4 }}>{errors[key]}</div>}
    </div>
  )

  return (
    <main style={{ padding: 24, maxWidth: 540, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.3rem', marginBottom: 20 }}>Checkout</h1>
      <form onSubmit={handleSubmit}>
        {field('Full name', name, setName, 'name')}
        {field('Phone number', phone, setPhone, 'phone', 'tel')}
        {field('Email', email, setEmail, 'email', 'email')}
        {field('Delivery address', address, setAddress, 'address')}

        <div style={{ background: 'var(--panel)', borderRadius: 10, padding: '14px 18px', marginBottom: 20, boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 6 }}>
            <span>Subtotal</span><span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 6 }}>
            <span>Shipping</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {shipping === 0 ? <span style={{ color: '#06D6A0', fontWeight: 600 }}>Free</span> : formatMoney(shipping)}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, borderTop: '1px solid #e0e9ec', paddingTop: 8 }}>
            <span>Total</span><span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(total)}</span>
          </div>
        </div>

        {serverError && <div style={{ color: '#EF476F', marginBottom: 12, fontSize: '0.9rem' }}>{serverError}</div>}

        <button
          type="submit"
          disabled={submitting}
          style={{
            width: '100%', background: 'var(--brand-primary)', color: 'var(--brand-ink)',
            border: 'none', borderRadius: 8, padding: '12px', fontWeight: 700,
            fontSize: '1rem', opacity: submitting ? 0.7 : 1
          }}
        >
          {submitting ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </main>
  )
}
