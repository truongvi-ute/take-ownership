import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, formatMoney, imageUrl, GRADE_LABEL, GRADE_COLOR, type Product } from '../api'
import { useCart } from '../hooks/useCart'
import GradeBadge from '../components/GradeBadge'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { add, items } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => { if (id) getProduct(id).then(p => { setProduct(p); setTimeout(() => setVisible(true), 40) }) }, [id])

  if (!product) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{
        width: 36, height: 36, borderRadius: '50%',
        border: '3px solid var(--c-mist)',
        borderTopColor: 'var(--c-green)',
        animation: 'spin .7s linear infinite',
      }} />
    </div>
  )

  const soldOut = product.stock === 0
  const inCart = items.find(i => i.product.id === product.id)?.quantity ?? 0
  const gradeColor = GRADE_COLOR[product.grade] ?? 'var(--c-green)'
  const batteryColor = (product.battery ?? 0) >= 80
    ? 'var(--c-green)' : (product.battery ?? 0) >= 50 ? 'var(--c-yellow)' : 'var(--c-red)'

  const handleAdd = () => {
    add(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <main style={{
      maxWidth: 1040, margin: '0 auto', padding: 'var(--sp-32) var(--sp-24)',
      opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(10px)',
      transition: 'opacity .4s var(--ease-out), transform .4s var(--ease-out)',
    }}>
      {/* Back */}
      <button onClick={() => navigate(-1)} style={{
        display: 'inline-flex', alignItems: 'center', gap: 'var(--sp-6)',
        background: 'none', border: 'none', cursor: 'pointer',
        color: 'var(--c-muted)', fontSize: 'var(--t-13)', fontWeight: 500,
        marginBottom: 'var(--sp-24)', padding: 0,
        transition: 'color .15s',
      }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--c-ink)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--c-muted)'}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Quay lại
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-40)', alignItems: 'start' }}>

        {/* ── Left: image ── */}
        <div style={{ position: 'relative' }}>
          <ProductImage product={product} soldOut={soldOut} gradeColor={gradeColor} />
          {/* Grade badge below image */}
          <div style={{ marginTop: 'var(--sp-12)', display: 'flex', justifyContent: 'center' }}>
            <GradeBadge grade={product.grade} size="md" />
          </div>
        </div>

        {/* ── Right: info ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-24)' }}>

          {/* Title + price block */}
          <div>
            <div style={{ fontSize: 'var(--t-12)', fontWeight: 600, color: 'var(--c-muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 'var(--sp-8)' }}>
              {product.category?.replace('dien-thoai', 'Điện thoại').replace('may-tinh-bang', 'Máy tính bảng').replace('laptop', 'Laptop').replace('phu-kien', 'Phụ kiện') ?? 'Sản phẩm'}
            </div>
            <h1 style={{
              fontSize: 'var(--t-28)', fontWeight: 800, lineHeight: 1.2,
              letterSpacing: '-0.025em', color: 'var(--c-ink)', marginBottom: 'var(--sp-16)',
            }}>{product.name}</h1>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--sp-12)' }}>
              <span style={{
                fontSize: 'var(--t-32)', fontWeight: 900,
                fontFamily: "'JetBrains Mono', monospace", letterSpacing: '-0.03em',
                color: 'var(--c-ink)',
              }}>{formatMoney(product.price)}</span>
              <span style={{
                fontSize: 'var(--t-13)', fontWeight: 600,
                color: soldOut ? 'var(--c-red)' : product.stock <= 3 ? 'var(--c-yellow)' : 'var(--c-muted)',
                background: soldOut ? 'rgba(239,71,111,.08)' : product.stock <= 3 ? 'rgba(255,193,69,.12)' : 'transparent',
                padding: soldOut || product.stock <= 3 ? '2px 8px' : '0',
                borderRadius: 'var(--r-full)',
              }}>
                {soldOut ? 'Hết hàng' : product.stock <= 3 ? `⚠ Chỉ còn ${product.stock}` : `Còn ${product.stock}`}
              </span>
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'var(--c-mist)', opacity: 0.6 }} />

          {/* Specs: battery + grade */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-16)' }}>
            {/* Battery */}
            {product.battery !== null && (
              <div style={{
                background: 'var(--c-raised)',
                borderRadius: 'var(--r-12)',
                padding: 'var(--sp-16)',
                border: '1px solid var(--c-mist)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-8)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-6)' }}>
                    <span style={{ fontSize: 14 }}>🔋</span>
                    <span style={{ fontSize: 'var(--t-13)', fontWeight: 600, color: 'var(--c-muted)' }}>Dung lượng pin</span>
                  </div>
                  <span style={{
                    fontFamily: "'JetBrains Mono', monospace", fontWeight: 800,
                    fontSize: 'var(--t-18)', color: 'var(--c-ink)',
                  }}>{product.battery}%</span>
                </div>
                <div style={{ background: 'var(--c-mist)', borderRadius: 'var(--r-full)', height: 10, overflow: 'hidden', opacity: 0.5 + 0.5 }}>
                  <div style={{
                    height: '100%', borderRadius: 'var(--r-full)',
                    width: `${product.battery}%`,
                    background: batteryColor,
                    boxShadow: `0 0 10px ${batteryColor}80`,
                    transition: 'width .6s var(--ease-out)',
                  }} />
                </div>
                <div style={{ fontSize: 'var(--t-11)', color: 'var(--c-faint)', marginTop: 'var(--sp-6)' }}>
                  {(product.battery ?? 0) >= 80 ? 'Pin tốt — dùng được cả ngày' : (product.battery ?? 0) >= 50 ? 'Pin trung bình — nên mang sạc' : 'Pin thấp — cần sạc thường xuyên'}
                </div>
              </div>
            )}

            {/* Grade info */}
            <div style={{
              background: gradeColor + '0D',
              borderRadius: 'var(--r-12)',
              padding: 'var(--sp-16)',
              border: `1px solid ${gradeColor}33`,
            }}>
              <div style={{ fontSize: 'var(--t-12)', fontWeight: 700, color: 'var(--c-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 'var(--sp-6)' }}>
                Tình trạng máy
              </div>
              <div style={{ fontWeight: 700, fontSize: 'var(--t-14)', color: 'var(--c-ink)', marginBottom: 'var(--sp-4)' }}>
                Grade {product.grade} — {GRADE_LABEL[product.grade]}
              </div>
              <div style={{ fontSize: 'var(--t-13)', color: 'var(--c-muted)', lineHeight: 1.55 }}>
                {product.grade === 'A' ? 'Máy không có vết trầy, đẹp như mới. Toàn bộ chức năng hoạt động đầy đủ.' :
                 product.grade === 'B' ? 'Có một vài vết trầy nhỏ khi soi kỹ, không ảnh hưởng đến trải nghiệm sử dụng.' :
                 product.grade === 'C' ? 'Có vết trầy rõ ở vỏ ngoài nhưng màn hình và chức năng hoạt động bình thường.' :
                 'Dùng để lấy linh kiện thay thế. Không đảm bảo toàn bộ chức năng hoạt động.'}
              </div>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <p style={{ fontSize: 'var(--t-14)', color: 'var(--c-muted)', lineHeight: 1.7 }}>
              {product.description}
            </p>
          )}

          {/* Divider */}
          <div style={{ height: 1, background: 'var(--c-mist)', opacity: 0.6 }} />

          {/* Add to cart */}
          {!soldOut ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-12)' }}>
              {/* Qty */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-12)' }}>
                <span style={{ fontSize: 'var(--t-13)', fontWeight: 600, color: 'var(--c-muted)' }}>Số lượng</span>
                <div style={{
                  display: 'flex', alignItems: 'center',
                  background: 'var(--c-raised)',
                  borderRadius: 'var(--r-10)',
                  border: '1.5px solid var(--c-mist)',
                  overflow: 'hidden',
                }}>
                  <button onClick={() => setQty(q => Math.max(1, q - 1))}
                    style={{
                      width: 36, height: 36, border: 'none', background: 'transparent',
                      fontSize: 18, fontWeight: 500, color: qty <= 1 ? 'var(--c-faint)' : 'var(--c-ink)',
                      cursor: qty <= 1 ? 'default' : 'pointer', transition: 'color .1s',
                    }}>−</button>
                  <span style={{
                    minWidth: 32, textAlign: 'center',
                    fontFamily: "'JetBrains Mono', monospace", fontWeight: 800,
                    fontSize: 'var(--t-16)', color: 'var(--c-ink)',
                  }}>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    disabled={qty >= product.stock}
                    style={{
                      width: 36, height: 36, border: 'none', background: 'transparent',
                      fontSize: 18, fontWeight: 500,
                      color: qty >= product.stock ? 'var(--c-faint)' : 'var(--c-ink)',
                      cursor: qty >= product.stock ? 'default' : 'pointer', transition: 'color .1s',
                    }}>+</button>
                </div>
                {inCart > 0 && (
                  <span style={{ fontSize: 'var(--t-12)', color: 'var(--c-muted)' }}>
                    Đã có {inCart} trong giỏ
                  </span>
                )}
              </div>

              {/* CTA */}
              <button onClick={handleAdd} style={{
                height: 50, borderRadius: 'var(--r-12)', border: 'none',
                background: added
                  ? 'linear-gradient(135deg, #04b888, var(--c-green))'
                  : 'linear-gradient(135deg, var(--c-green), var(--c-green-dk))',
                color: 'var(--c-ink)', fontWeight: 800, fontSize: 'var(--t-16)',
                cursor: 'pointer', fontFamily: 'inherit',
                boxShadow: added ? 'none' : 'var(--sh-green)',
                transform: added ? 'scale(0.99)' : 'scale(1)',
                transition: 'all .2s var(--ease-spring)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--sp-8)',
                letterSpacing: '-0.01em',
              }}>
                {added
                  ? <><CheckIcon />&nbsp;Đã thêm vào giỏ</>
                  : <>🛒&nbsp;Thêm vào giỏ · {formatMoney(product.price * qty)}</>
                }
              </button>
            </div>
          ) : (
            <div style={{
              height: 50, borderRadius: 'var(--r-12)',
              background: 'var(--c-raised)', border: '1.5px solid var(--c-mist)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 'var(--t-14)', fontWeight: 700, color: 'var(--c-faint)',
            }}>Sản phẩm đã hết hàng</div>
          )}

          {/* Trust badges */}
          <div style={{ display: 'flex', gap: 'var(--sp-16)', flexWrap: 'wrap' }}>
            {[
              { icon: '🛡', text: 'Bảo hành 30 ngày' },
              { icon: '🔍', text: 'Đã kiểm tra kỹ' },
              { icon: '🚚', text: 'Giao hàng toàn quốc' },
            ].map(b => (
              <div key={b.text} style={{
                display: 'flex', alignItems: 'center', gap: 'var(--sp-6)',
                fontSize: 'var(--t-12)', color: 'var(--c-muted)', fontWeight: 600,
              }}>
                <span style={{ fontSize: 14 }}>{b.icon}</span>
                {b.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}

function ProductImage({ product, soldOut, gradeColor }: { product: Product; soldOut: boolean; gradeColor: string }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 'var(--r-24)',
        overflow: 'hidden',
        position: 'relative',
        boxShadow: hovered
          ? `var(--sh-xl), 0 0 0 2px ${gradeColor}44`
          : 'var(--sh-lg)',
        transform: hovered
          ? 'perspective(1200px) rotateY(-3deg) rotateX(1deg) scale(1.01)'
          : 'perspective(1200px) rotateY(0deg) rotateX(0deg) scale(1)',
        transition: 'transform .35s var(--ease-out), box-shadow .35s ease',
      }}
    >
      {imageUrl(product.image)
        ? <img src={imageUrl(product.image)!} alt={product.name}
            style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover',
              transform: hovered ? 'scale(1.04)' : 'scale(1)',
              transition: 'transform .35s var(--ease-out)',
            }} />
        : <div style={{
            width: '100%', aspectRatio: '4/3',
            background: `linear-gradient(145deg, ${gradeColor}22, ${gradeColor}0A)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72,
          }}>
            {product.category === 'laptop' ? '💻' : product.category === 'dien-thoai' ? '📱' : '📟'}
          </div>
      }
      {/* Gloss overlay */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'linear-gradient(145deg, rgba(255,255,255,.14) 0%, transparent 55%)',
      }} />
      {soldOut && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(7,59,76,.55)', backdropFilter: 'blur(4px)',
        }}>
          <span style={{
            background: 'var(--c-red)', color: '#fff',
            borderRadius: 'var(--r-10)', padding: 'var(--sp-8) var(--sp-24)',
            fontWeight: 800, fontSize: 'var(--t-16)', letterSpacing: '0.02em',
          }}>Hết hàng</span>
        </div>
      )}
    </div>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 8l3.5 3.5L13 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
