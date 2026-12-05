import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { formatMoney, imageUrl } from '../api'

const FREE_THRESHOLD = 500_000
const FLAT_SHIP = 30_000

export default function CartPage() {
  const { items, update, remove, subtotal } = useCart()
  const navigate = useNavigate()

  const shipping = items.length > 0 ? (subtotal >= FREE_THRESHOLD ? 0 : FLAT_SHIP) : 0
  const total = subtotal + shipping
  const toFreeShipping = FREE_THRESHOLD - subtotal
  const freePercent = Math.min(100, (subtotal / FREE_THRESHOLD) * 100)

  if (items.length === 0) return (
    <main style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      {/* Giant 3D cart icon */}
      <div style={{
        width: 120, height: 120, borderRadius: '50%',
        background: 'linear-gradient(145deg, #e8f8f4, #cceee6)',
        boxShadow: '0 20px 60px rgba(6,214,160,.2), inset 0 -4px 10px rgba(6,214,160,.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 52, marginBottom: 28,
        transform: 'perspective(400px) rotateX(8deg)',
      }}>🛒</div>
      <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 10, color: 'var(--brand-ink)' }}>
        Giỏ hàng trống
      </h2>
      <p style={{ color: '#5a7a85', marginBottom: 28, fontSize: '0.95rem' }}>
        Bạn chưa thêm sản phẩm nào.
      </p>
      <Link to="/" style={{
        background: 'linear-gradient(135deg, #06D6A0, #00c48c)',
        color: 'var(--brand-ink)', borderRadius: 12, padding: '12px 32px',
        fontWeight: 800, display: 'inline-block',
        boxShadow: '0 6px 24px rgba(6,214,160,.4)',
        transition: 'transform .15s, box-shadow .15s',
        fontSize: '1rem',
      }}>Khám phá sản phẩm →</Link>
    </main>
  )

  return (
    <main style={{ padding: '32px 24px', maxWidth: 820, margin: '0 auto' }}>
      {/* Page header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--brand-ink)', letterSpacing: '-0.02em' }}>
          Giỏ hàng
        </h1>
        <p style={{ color: '#5a7a85', fontSize: '0.88rem', marginTop: 4 }}>
          {items.length} sản phẩm · {formatMoney(subtotal)}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
        {/* Left: items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(({ product: p, quantity }) => (
            <CartRow
              key={p.id}
              name={p.name}
              image={p.image}
              price={p.price}
              stock={p.stock}
              quantity={quantity}
              onUpdate={q => update(p.id, q)}
              onRemove={() => remove(p.id)}
            />
          ))}
        </div>

        {/* Right: summary card */}
        <div style={{
          background: 'var(--panel)',
          borderRadius: 20,
          boxShadow: '0 8px 40px rgba(7,59,76,.12), 0 0 0 1px rgba(7,59,76,.05)',
          overflow: 'hidden',
          position: 'sticky', top: 20,
        }}>
          {/* Free shipping progress */}
          <div style={{
            padding: '16px 20px',
            background: toFreeShipping > 0
              ? 'linear-gradient(135deg, #FFF8E8, #FFF3D6)'
              : 'linear-gradient(135deg, #E6FAF5, #CCEEEB)',
            borderBottom: '1px solid rgba(7,59,76,.07)',
          }}>
            {toFreeShipping > 0 ? (
              <>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#073B4C', marginBottom: 8 }}>
                  🚚 Thêm <span style={{ fontFamily: 'JetBrains Mono, monospace', color: '#c8860a' }}>
                    {formatMoney(toFreeShipping)}
                  </span> để <span style={{ color: '#059669' }}>miễn phí ship</span>
                </div>
                <div style={{ background: 'rgba(7,59,76,.1)', borderRadius: 99, height: 8, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 99,
                    width: `${freePercent}%`,
                    background: 'linear-gradient(90deg, #FFC145, #f0a500)',
                    transition: 'width .5s cubic-bezier(.34,1.56,.64,1)',
                    boxShadow: '0 0 8px rgba(255,193,69,.6)',
                  }} />
                </div>
              </>
            ) : (
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#059669', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 18 }}>✅</span> Miễn phí vận chuyển!
              </div>
            )}
          </div>

          {/* Summary rows */}
          <div style={{ padding: '20px 20px 0' }}>
            <SummaryRow label="Tạm tính" value={formatMoney(subtotal)} />
            <SummaryRow
              label="Phí vận chuyển"
              value={shipping === 0 ? 'Miễn phí' : formatMoney(shipping)}
              valueColor={shipping === 0 ? '#059669' : undefined}
            />
            <div style={{
              borderTop: '2px dashed rgba(7,59,76,.1)',
              marginTop: 14, paddingTop: 16, paddingBottom: 20,
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
            }}>
              <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--brand-ink)' }}>Tổng cộng</span>
              <span style={{
                fontFamily: 'JetBrains Mono, monospace', fontWeight: 900,
                fontSize: '1.5rem', color: 'var(--brand-ink)',
                textShadow: '0 2px 8px rgba(7,59,76,.15)',
              }}>
                {formatMoney(total)}
              </span>
            </div>
          </div>

          {/* CTA */}
          <div style={{ padding: '0 20px 20px' }}>
            <button onClick={() => navigate('/checkout')}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #06D6A0, #00c48c)',
                color: 'var(--brand-ink)', border: 'none', borderRadius: 12,
                padding: '14px', fontWeight: 900, cursor: 'pointer',
                fontFamily: 'inherit', fontSize: '1rem',
                boxShadow: '0 6px 24px rgba(6,214,160,.45)',
                transition: 'transform .15s cubic-bezier(.34,1.56,.64,1), box-shadow .15s',
                letterSpacing: '-0.01em',
              }}
              onMouseEnter={e => {
                const b = e.currentTarget as HTMLButtonElement
                b.style.transform = 'translateY(-2px) scale(1.01)'
                b.style.boxShadow = '0 10px 32px rgba(6,214,160,.55)'
              }}
              onMouseLeave={e => {
                const b = e.currentTarget as HTMLButtonElement
                b.style.transform = ''
                b.style.boxShadow = '0 6px 24px rgba(6,214,160,.45)'
              }}
            >
              Tiến hành thanh toán →
            </button>
            <Link to="/" style={{
              display: 'block', textAlign: 'center', marginTop: 12,
              color: '#5a7a85', fontSize: '0.85rem', fontWeight: 600,
              transition: 'color .15s',
            }}>← Tiếp tục mua sắm</Link>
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
  const [hovered, setHovered] = useState(false)
  const [removing, setRemoving] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', gap: 14, alignItems: 'center',
        background: 'var(--panel)',
        borderRadius: 16, padding: '14px 16px',
        boxShadow: hovered
          ? '0 8px 32px rgba(7,59,76,.12), 0 0 0 2px rgba(6,214,160,.2)'
          : '0 2px 12px rgba(7,59,76,.07)',
        transform: hovered ? 'translateX(3px)' : 'translateX(0)',
        opacity: removing ? 0.3 : 1,
        transition: 'all .2s cubic-bezier(.34,1.56,.64,1)',
      }}
    >
      {/* Product image */}
      <div style={{
        width: 68, height: 62, borderRadius: 11, overflow: 'hidden', flexShrink: 0,
        boxShadow: '0 4px 14px rgba(7,59,76,.12)',
        transform: hovered ? 'perspective(300px) rotateY(-6deg) scale(1.04)' : 'perspective(300px) rotateY(0deg)',
        transition: 'transform .25s ease',
      }}>
        {imageUrl(image)
          ? <img src={imageUrl(image)!} alt={name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #e0e9ec, #cdd8db)' }} />
        }
      </div>

      {/* Name + price */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 700, fontSize: '0.92rem', color: 'var(--brand-ink)',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 4,
        }}>{name}</div>
        <div style={{ fontSize: '0.82rem', color: '#5a7a85', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>
          {formatMoney(price)} / cái
        </div>
      </div>

      {/* Qty controls */}
      <div style={{
        display: 'flex', alignItems: 'center',
        background: '#f0f4f5', borderRadius: 10,
        border: '1.5px solid #e0e9ec', flexShrink: 0,
        overflow: 'hidden',
      }}>
        <button onClick={() => onUpdate(quantity - 1)}
          style={{
            width: 34, height: 36, border: 'none', background: 'transparent',
            cursor: 'pointer', fontWeight: 800, color: 'var(--brand-ink)', fontSize: '1.1rem',
          }}>−</button>
        <span style={{
          minWidth: 28, textAlign: 'center',
          fontFamily: 'JetBrains Mono, monospace', fontWeight: 800,
          fontSize: '0.9rem', color: 'var(--brand-ink)',
        }}>{quantity}</span>
        <button onClick={() => onUpdate(Math.min(stock, quantity + 1))}
          disabled={quantity >= stock}
          style={{
            width: 34, height: 36, border: 'none', background: 'transparent',
            cursor: quantity >= stock ? 'not-allowed' : 'pointer',
            fontWeight: 800, color: quantity >= stock ? '#cdd8db' : 'var(--brand-ink)', fontSize: '1.1rem',
          }}>+</button>
      </div>

      {/* Line total */}
      <div style={{
        minWidth: 100, textAlign: 'right',
        fontWeight: 900, fontFamily: 'JetBrains Mono, monospace',
        fontSize: '0.95rem', color: 'var(--brand-ink)', flexShrink: 0,
      }}>
        {formatMoney(price * quantity)}
      </div>

      {/* Remove */}
      <button
        onClick={() => { setRemoving(true); setTimeout(() => onRemove(), 220) }}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: '#cdd8db', fontSize: '1rem', padding: '0 2px', flexShrink: 0,
          transition: 'color .15s, transform .15s',
          borderRadius: 6, lineHeight: 1,
        }}
        onMouseEnter={e => {
          const b = e.currentTarget as HTMLButtonElement
          b.style.color = '#EF476F'; b.style.transform = 'scale(1.2)'
        }}
        onMouseLeave={e => {
          const b = e.currentTarget as HTMLButtonElement
          b.style.color = '#cdd8db'; b.style.transform = ''
        }}
      >✕</button>
    </div>
  )
}

function SummaryRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between',
      marginBottom: 12, fontSize: '0.9rem', color: '#5a7a85',
    }}>
      <span>{label}</span>
      <span style={{
        fontFamily: 'JetBrains Mono, monospace', fontWeight: 700,
        color: valueColor ?? 'var(--brand-ink)',
      }}>{value}</span>
    </div>
  )
}
