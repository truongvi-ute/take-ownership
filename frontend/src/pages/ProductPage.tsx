import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, formatMoney, imageUrl, GRADE_LABEL, type Product } from '../api'
import { useCart } from '../hooks/useCart'
import GradeBadge from '../components/GradeBadge'

export default function ProductPage() {
  const { id }   = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { add, items } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty,  setQty]  = useState(1)
  const [added, setAdded] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!id) return
    getProduct(id).then(p => { setProduct(p); setTimeout(() => setReady(true), 50) })
  }, [id])

  if (!product) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ width: 28, height: 28, border: '2.5px solid var(--line)', borderTopColor: 'var(--green)', borderRadius: '50%', animation: 'spin .6s linear infinite' }} />
    </div>
  )

  const sold    = product.stock === 0
  const low     = !sold && product.stock <= 3
  const inCart  = items.find(i => i.product.id === product.id)?.quantity ?? 0
  const batC    = (product.battery ?? 0) >= 80 ? 'var(--green)' : (product.battery ?? 0) >= 50 ? 'var(--yellow)' : 'var(--red)'
  const lineTotal = formatMoney(product.price * qty)

  const doAdd = () => { add(product, qty); setAdded(true); setTimeout(() => setAdded(false), 2000) }

  return (
    <main style={{
      maxWidth: 1040, margin: '0 auto', padding: 'var(--s32) var(--s24)',
      opacity: ready ? 1 : 0, transform: ready ? 'none' : 'translateY(8px)',
      transition: 'opacity var(--slow) var(--ease-o), transform var(--slow) var(--ease-o)',
    }}>

      {/* Back link — ghost, text weight only */}
      <button onClick={() => navigate(-1)} style={{
        display: 'inline-flex', alignItems: 'center', gap: 'var(--s6)',
        background: 'none', border: 'none', cursor: 'pointer',
        color: 'var(--ink2)', fontSize: 'var(--f13)', fontWeight: 400,
        marginBottom: 'var(--s24)', padding: 0,
        transition: `color var(--fast)`,
      }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--ink)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--ink2)'}
      >← Quay lại</button>

      {/* ── 2-column layout: image 55% / info 45% ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '55fr 45fr', gap: 'var(--s40)', alignItems: 'start' }}>

        {/* LEFT — image, visual weight carrier */}
        <div>
          <ImagePanel product={product} sold={sold} />
          {/* Grade badge below image, centered */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--s14)' }}>
            <GradeBadge grade={product.grade} size="md" />
          </div>
        </div>

        {/* RIGHT — info, read top-to-bottom */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s24)' }}>

          {/* Category eyebrow */}
          <p style={{ fontSize: 'var(--f11)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink3)' }}>
            {({ laptop: 'Laptop', 'dien-thoai': 'Điện thoại', 'may-tinh-bang': 'Máy tính bảng', 'phu-kien': 'Phụ kiện' } as Record<string,string>)[product.category ?? ''] ?? 'Sản phẩm'}
          </p>

          {/* Name + price — the two heaviest elements */}
          <div>
            <h1 style={{ fontSize: 'var(--f28)', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.025em', color: 'var(--ink)', marginBottom: 'var(--s16)' }}>
              {product.name}
            </h1>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--s12)' }}>
              <span style={{ fontSize: 'var(--f32)', fontWeight: 900, fontFamily: "'JetBrains Mono', monospace", letterSpacing: '-0.03em', color: 'var(--ink)' }}>
                {formatMoney(product.price)}
              </span>
              {/* Stock — semantic color, not green */}
              <span style={{ fontSize: 'var(--f12)', fontWeight: 600, color: sold ? 'var(--red)' : low ? 'var(--yellow)' : 'var(--ink3)' }}>
                {sold ? 'Hết hàng' : low ? `chỉ còn ${product.stock}` : `còn ${product.stock}`}
              </span>
            </div>
          </div>

          <div style={{ height: 1, background: 'var(--line)' }} />

          {/* Specs — restrained cards, border-only style */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s10)' }}>

            {/* Battery */}
            {product.battery !== null && (
              <div style={{ border: '1px solid var(--line)', borderRadius: 'var(--r10)', padding: 'var(--s14) var(--s16)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--s8)' }}>
                  <span style={{ fontSize: 'var(--f12)', fontWeight: 500, color: 'var(--ink2)' }}>Dung lượng pin</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 'var(--f16)', color: batC }}>{product.battery}%</span>
                </div>
                <div style={{ height: 8, background: 'var(--line)', borderRadius: 'var(--rF)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${product.battery}%`, background: batC, borderRadius: 'var(--rF)', transition: 'width .6s var(--ease-o)' }} />
                </div>
                <p style={{ fontSize: 'var(--f11)', color: 'var(--ink3)', marginTop: 'var(--s6)' }}>
                  {(product.battery ?? 0) >= 80 ? 'Dùng được cả ngày' : (product.battery ?? 0) >= 50 ? 'Nên mang theo sạc' : 'Cần sạc thường xuyên'}
                </p>
              </div>
            )}

            {/* Grade description */}
            <div style={{ border: '1px solid var(--line)', borderRadius: 'var(--r10)', padding: 'var(--s14) var(--s16)' }}>
              <p style={{ fontSize: 'var(--f11)', fontWeight: 600, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 'var(--s6)' }}>Tình trạng máy</p>
              <p style={{ fontWeight: 600, fontSize: 'var(--f13)', color: 'var(--ink)', marginBottom: 4 }}>Grade {product.grade} · {GRADE_LABEL[product.grade]}</p>
              <p style={{ fontSize: 'var(--f13)', color: 'var(--ink2)', lineHeight: 1.6 }}>
                {product.grade === 'A' ? 'Máy không có vết trầy, đẹp như mới. Toàn bộ chức năng hoạt động đầy đủ.'
                  : product.grade === 'B' ? 'Có một vài vết trầy nhỏ khi soi kỹ, không ảnh hưởng trải nghiệm.'
                  : product.grade === 'C' ? 'Có vết trầy rõ ở vỏ ngoài, màn hình và chức năng vẫn bình thường.'
                  : 'Dùng để lấy linh kiện thay thế. Không đảm bảo toàn bộ chức năng.'}
              </p>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <p style={{ fontSize: 'var(--f14)', color: 'var(--ink2)', lineHeight: 1.7 }}>{product.description}</p>
          )}

          <div style={{ height: 1, background: 'var(--line)' }} />

          {/* Add to cart — THE accent zone */}
          {!sold ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s12)' }}>
              {/* Qty — inline, compact */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s12)' }}>
                <span style={{ fontSize: 'var(--f12)', color: 'var(--ink2)', fontWeight: 500 }}>Số lượng</span>
                <QtyPicker qty={qty} max={product.stock} onChange={setQty} />
                {inCart > 0 && (
                  <span style={{ fontSize: 'var(--f11)', color: 'var(--ink3)' }}>Đã có {inCart} trong giỏ</span>
                )}
              </div>

              {/* CTA — green, full width, single accent on page */}
              <button onClick={doAdd} style={{
                height: 48, borderRadius: 'var(--r10)', border: 'none',
                background: added ? 'var(--green-dk)' : 'var(--green)',
                color: 'var(--ink)', fontWeight: 700, fontSize: 'var(--f14)',
                cursor: 'pointer', fontFamily: 'inherit',
                boxShadow: added ? 'none' : 'var(--z-green)',
                transition: `all var(--mid) var(--spring)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--s8)',
                letterSpacing: '-0.01em',
              }}>
                {added
                  ? '✓ Đã thêm vào giỏ'
                  : `Thêm vào giỏ · ${lineTotal}`}
              </button>

              {/* Trust row — text-only, no icons competing */}
              <div style={{ display: 'flex', gap: 'var(--s16)', justifyContent: 'center' }}>
                {['Bảo hành 30 ngày', 'Đã kiểm tra kỹ', 'Giao toàn quốc'].map(t => (
                  <span key={t} style={{ fontSize: 'var(--f11)', color: 'var(--ink3)', fontWeight: 500 }}>{t}</span>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ height: 48, borderRadius: 'var(--r10)', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 'var(--f13)', color: 'var(--ink3)', fontWeight: 500 }}>
              Sản phẩm đã hết hàng
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

/* ── ImagePanel ── */
function ImagePanel({ product, sold }: { product: Product; sold: boolean }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        borderRadius: 'var(--r20)', overflow: 'hidden', position: 'relative',
        boxShadow: hov ? 'var(--z5)' : 'var(--z3)',
        transform: hov ? 'perspective(1000px) rotateY(-2.5deg) rotateX(1deg)' : 'perspective(1000px) rotateY(0) rotateX(0)',
        transition: `transform var(--mid) var(--ease-o), box-shadow var(--mid)`,
      }}
    >
      {imageUrl(product.image)
        ? <img src={imageUrl(product.image)!} alt={product.name} style={{
            width: '100%', aspectRatio: '4/3', objectFit: 'cover',
            transform: hov ? 'scale(1.03)' : 'scale(1)',
            transition: `transform .4s var(--ease-o)`,
          }} />
        : <div style={{ width: '100%', aspectRatio: '4/3', background: 'var(--lift)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, opacity: .5 }}>
            {product.category === 'laptop' ? '💻' : product.category === 'dien-thoai' ? '📱' : '📟'}
          </div>
      }
      {/* Top gloss */}
      <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(145deg, rgba(255,255,255,.1) 0%, transparent 45%)' }} />
      {sold && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,46,58,.5)', backdropFilter: 'blur(4px)' }}>
          <span style={{ background: 'var(--red)', color: '#fff', borderRadius: 'var(--r8)', padding: 'var(--s8) var(--s24)', fontWeight: 700, fontSize: 'var(--f16)' }}>Hết hàng</span>
        </div>
      )}
    </div>
  )
}

/* ── QtyPicker ── */
function QtyPicker({ qty, max, onChange }: { qty: number; max: number; onChange: (n: number) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--line)', borderRadius: 'var(--r8)', overflow: 'hidden' }}>
      <button onClick={() => onChange(Math.max(1, qty - 1))}
        style={{ width: 32, height: 32, border: 'none', background: 'transparent', fontSize: 16, fontWeight: 400, color: qty <= 1 ? 'var(--ink3)' : 'var(--ink)', cursor: qty <= 1 ? 'default' : 'pointer' }}>−</button>
      <span style={{ minWidth: 28, textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 'var(--f14)', color: 'var(--ink)' }}>{qty}</span>
      <button onClick={() => onChange(Math.min(max, qty + 1))}
        disabled={qty >= max}
        style={{ width: 32, height: 32, border: 'none', background: 'transparent', fontSize: 16, fontWeight: 400, color: qty >= max ? 'var(--ink3)' : 'var(--ink)', cursor: qty >= max ? 'default' : 'pointer' }}>+</button>
    </div>
  )
}
