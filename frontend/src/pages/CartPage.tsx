import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { formatMoney, imageUrl } from '../api'

const FREE = 500_000
const SHIP = 30_000

export default function CartPage() {
  const { items, update, remove, subtotal } = useCart()
  const navigate = useNavigate()
  const shipping  = items.length && subtotal >= FREE ? 0 : items.length ? SHIP : 0
  const total     = subtotal + shipping
  const toFree    = Math.max(0, FREE - subtotal)
  const freePct   = Math.min(100, (subtotal / FREE) * 100)

  if (!items.length) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 'var(--s16)', textAlign: 'center' }}>
      <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--lift)', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32 }}>🛒</div>
      <div>
        <p style={{ fontWeight: 700, fontSize: 'var(--f16)', color: 'var(--ink)', marginBottom: 'var(--s6)' }}>Giỏ hàng trống</p>
        <p style={{ fontSize: 'var(--f13)', color: 'var(--ink2)' }}>Bạn chưa thêm sản phẩm nào</p>
      </div>
      <Link to="/" style={{
        height: 40, padding: '0 var(--s24)', borderRadius: 'var(--r8)',
        background: 'var(--green)', color: 'var(--ink)', fontWeight: 600, fontSize: 'var(--f13)',
        display: 'inline-flex', alignItems: 'center', boxShadow: 'var(--z-green)',
      }}>Xem sản phẩm</Link>
    </div>
  )

  return (
    <main style={{ maxWidth: 1040, margin: '0 auto', padding: 'var(--s32) var(--s24)' }}>
      <h1 style={{ fontWeight: 800, fontSize: 'var(--f24)', letterSpacing: '-0.02em', color: 'var(--ink)', marginBottom: 'var(--s6)' }}>Giỏ hàng</h1>
      <p style={{ fontSize: 'var(--f13)', color: 'var(--ink2)', marginBottom: 'var(--s28)' }}>{items.length} sản phẩm</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 'var(--s24)', alignItems: 'start' }}>

        {/* ── List — left, light ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s8)' }}>
          {items.map(({ product: p, quantity }) => (
            <CartRow key={p.id} name={p.name} image={p.image} price={p.price}
              stock={p.stock} quantity={quantity}
              onUpdate={q => update(p.id, q)} onRemove={() => remove(p.id)} />
          ))}
          <Link to="/" style={{ fontSize: 'var(--f12)', color: 'var(--ink2)', marginTop: 'var(--s8)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>← Tiếp tục mua sắm</Link>
        </div>

        {/* ── Summary — right, elevated ── */}
        <div style={{ background: 'var(--surface)', borderRadius: 'var(--r16)', border: '1px solid var(--line)', overflow: 'hidden', position: 'sticky', top: 76 }}>

          {/* Free shipping progress */}
          <div style={{ padding: 'var(--s14) var(--s18)', borderBottom: '1px solid var(--line)', background: toFree > 0 ? 'var(--lift)' : 'var(--green-bg)' }}>
            {toFree > 0 ? (
              <>
                <p style={{ fontSize: 'var(--f12)', color: 'var(--ink2)', marginBottom: 'var(--s8)' }}>
                  Thêm <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: 'var(--ink)' }}>{formatMoney(toFree)}</span> để <span style={{ color: 'var(--grade-A-c)', fontWeight: 600 }}>miễn phí ship</span>
                </p>
                <div style={{ height: 4, background: 'var(--line)', borderRadius: 'var(--rF)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${freePct}%`, background: 'var(--yellow)', borderRadius: 'var(--rF)', transition: 'width .4s var(--ease-o)' }} />
                </div>
              </>
            ) : (
              <p style={{ fontSize: 'var(--f12)', fontWeight: 600, color: 'var(--grade-A-c)' }}>✓ Miễn phí vận chuyển</p>
            )}
          </div>

          {/* Totals */}
          <div style={{ padding: 'var(--s16) var(--s18)' }}>
            <Row label="Tạm tính" value={formatMoney(subtotal)} />
            <Row label="Vận chuyển" value={shipping === 0 ? 'Miễn phí' : formatMoney(shipping)} valueColor={shipping === 0 ? 'var(--grade-A-c)' : undefined} />
            <div style={{ borderTop: '1px solid var(--line)', marginTop: 'var(--s12)', paddingTop: 'var(--s12)', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontWeight: 700, fontSize: 'var(--f14)', color: 'var(--ink)' }}>Tổng cộng</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 'var(--f24)', color: 'var(--ink)', letterSpacing: '-0.02em' }}>{formatMoney(total)}</span>
            </div>
          </div>

          {/* CTA */}
          <div style={{ padding: '0 var(--s18) var(--s18)' }}>
            <button onClick={() => navigate('/checkout')} style={{
              width: '100%', height: 46, borderRadius: 'var(--r10)', border: 'none',
              background: 'var(--green)', color: 'var(--ink)', fontWeight: 700, fontSize: 'var(--f14)',
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: 'var(--z-green)',
              transition: `transform var(--fast) var(--spring), box-shadow var(--fast)`,
              letterSpacing: '-0.01em',
            }}
              onMouseEnter={e => { const b = e.currentTarget as HTMLElement; b.style.transform = 'translateY(-2px)'; b.style.boxShadow = 'var(--z-green2)' }}
              onMouseLeave={e => { const b = e.currentTarget as HTMLElement; b.style.transform = ''; b.style.boxShadow = 'var(--z-green)' }}
            >Tiến hành thanh toán →</button>
          </div>
        </div>
      </div>
    </main>
  )
}

function CartRow({ name, image, price, stock, quantity, onUpdate, onRemove }: {
  name: string; image: string | null; price: number; stock: number
  quantity: number; onUpdate: (q: number) => void; onRemove: () => void
}) {
  const [removing, setRemoving] = useState(false)
  return (
    <div style={{
      display: 'flex', gap: 'var(--s12)', alignItems: 'center',
      background: 'var(--surface)', borderRadius: 'var(--r12)',
      padding: 'var(--s12) var(--s14)',
      border: '1px solid var(--line)',
      opacity: removing ? 0 : 1, transition: `opacity .2s`,
    }}>
      {/* Thumbnail */}
      <div style={{ width: 60, height: 54, borderRadius: 'var(--r8)', overflow: 'hidden', flexShrink: 0, background: 'var(--lift)', border: '1px solid var(--line)' }}>
        {imageUrl(image) ? <img src={imageUrl(image)!} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ width: '100%', height: '100%' }} />}
      </div>

      {/* Name + unit price */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 600, fontSize: 'var(--f13)', color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 2 }}>{name}</p>
        <p style={{ fontSize: 'var(--f11)', color: 'var(--ink3)', fontFamily: "'JetBrains Mono', monospace" }}>{formatMoney(price)}</p>
      </div>

      {/* Qty stepper */}
      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--line)', borderRadius: 'var(--r6)', overflow: 'hidden', flexShrink: 0 }}>
        <button onClick={() => onUpdate(quantity - 1)} style={{ width: 28, height: 28, border: 'none', background: 'transparent', color: 'var(--ink)', fontSize: 14 }}>−</button>
        <span style={{ minWidth: 24, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 'var(--f12)' }}>{quantity}</span>
        <button onClick={() => onUpdate(Math.min(stock, quantity + 1))} disabled={quantity >= stock}
          style={{ width: 28, height: 28, border: 'none', background: 'transparent', color: quantity >= stock ? 'var(--ink3)' : 'var(--ink)', fontSize: 14 }}>+</button>
      </div>

      {/* Line total */}
      <span style={{ minWidth: 90, textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 'var(--f13)', color: 'var(--ink)', flexShrink: 0 }}>
        {formatMoney(price * quantity)}
      </span>

      {/* Remove */}
      <button onClick={() => { setRemoving(true); setTimeout(onRemove, 200) }}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--line)', fontSize: 16, flexShrink: 0, padding: '0 2px', transition: `color var(--fast)` }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--red)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--line)'}
      >×</button>
    </div>
  )
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--s10)', fontSize: 'var(--f13)', color: 'var(--ink2)' }}>
      <span>{label}</span>
      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: valueColor ?? 'var(--ink)' }}>{value}</span>
    </div>
  )
}
