import { useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, formatMoney, imageUrl, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'

/* ─── Scroll reveal hook ──────────────────────────────────── */
function useReveal(threshold = 0.15) {
  const ref  = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, visible }
}

/* ─── Parallax hook ───────────────────────────────────────── */
function useParallax(speed = 0.3) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onScroll = () => {
      const rect = el.getBoundingClientRect()
      const offset = (window.innerHeight / 2 - rect.top - rect.height / 2) * speed
      el.style.transform = `translateY(${offset}px)`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [speed])
  return ref
}

/* ─── Filter constants ────────────────────────────────────── */
const CATS = [
  { v: '', l: 'Tất cả' }, { v: 'laptop', l: 'Laptop' },
  { v: 'dien-thoai', l: 'Điện thoại' }, { v: 'may-tinh-bang', l: 'Máy tính bảng' },
  { v: 'phu-kien', l: 'Phụ kiện' },
]
const GRADES = [{ v: '', l: 'Mọi grade' }, { v: 'A', l: 'A' }, { v: 'B', l: 'B' }, { v: 'C', l: 'C' }, { v: 'Parts', l: 'Parts' }]
const SORTS = [{ v: '', l: 'Mặc định' }, { v: 'price-asc', l: '↑ Giá' }, { v: 'price-desc', l: '↓ Giá' }, { v: 'battery-desc', l: '🔋 Pin cao' }]

function sortBy(arr: Product[], s: string) {
  const c = [...arr]
  if (s === 'price-asc')    return c.sort((a, b) => a.price - b.price)
  if (s === 'price-desc')   return c.sort((a, b) => b.price - a.price)
  if (s === 'battery-desc') return c.sort((a, b) => (b.battery ?? -1) - (a.battery ?? -1))
  return c
}

/* ─── Home ─────────────────────────────────────────────────── */
export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [cat, setCat]           = useState('')
  const [grade, setGrade]       = useState('')
  const [sort, setSort]         = useState('')
  const [search, setSearch]     = useState('')

  const [loading, setLoading]   = useState(true)

  /* Cursor glow on hero */
  const heroRef    = useRef<HTMLElement>(null)
  const glowRef    = useRef<HTMLDivElement>(null)
  const parallaxBg = useParallax(0.25)

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!heroRef.current || !glowRef.current) return
    const { left, top } = heroRef.current.getBoundingClientRect()
    glowRef.current.style.left = `${e.clientX - left}px`
    glowRef.current.style.top  = `${e.clientY - top}px`
  }, [])

  useEffect(() => {
    const el = heroRef.current
    if (!el) return
    el.addEventListener('mousemove', handleMouseMove as EventListener)
    return () => el.removeEventListener('mousemove', handleMouseMove as EventListener)
  }, [handleMouseMove])

  useEffect(() => {
    getProducts({ search: search || undefined, category: cat || undefined, grade: grade || undefined })
      .then(data => { setProducts(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [search, cat, grade])

  const list = sortBy(products, sort)

  /* Reveal for sections */
  const statsReveal  = useReveal(0.2)
  const trustReveal  = useReveal(0.1)
  const gridReveal   = useReveal(0.05)

  return (
    <div style={{ marginTop: -52 /* pull under transparent nav */ }}>

      {/* ═══════════════════════════════════════════════════════
          HERO — full viewport, cursor-reactive ambient light
      ════════════════════════════════════════════════════════ */}
      <section ref={heroRef} style={{
        minHeight: '100vh',
        background: 'linear-gradient(155deg, #061520 0%, #0C3447 55%, #0F4A65 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '0 24px', paddingTop: 80,
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Cursor-reactive ambient glow */}
        <div ref={glowRef} aria-hidden style={{
          position: 'absolute', pointerEvents: 'none',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(5,201,143,.13) 0%, transparent 65%)',
          transform: 'translate(-50%, -50%)',
          transition: 'left .6s var(--ease-o), top .6s var(--ease-o)',
          left: '60%', top: '40%',
        }} />

        {/* Parallax background rings */}
        <div ref={parallaxBg} aria-hidden style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
        }}>
          {[300, 500, 700, 950].map((sz, i) => (
            <div key={i} aria-hidden style={{
              position: 'absolute',
              width: sz, height: sz, borderRadius: '50%',
              border: `1px solid rgba(5,201,143,${0.08 - i * 0.015})`,
              top: '50%', left: '65%',
              transform: 'translate(-50%, -50%)',
            }} />
          ))}
        </div>

        {/* Floating label pills — decorative tech feel */}
        {[
          { text: 'Grade A · Như mới', top: '18%', right: '8%', delay: '.8s' },
          { text: '🔋 Pin 92%',        top: '55%', right: '5%', delay: '1s'  },
          { text: '30 ngày bảo hành', top: '75%', right: '12%', delay: '1.2s'},
        ].map(p => (
          <div key={p.text} aria-hidden style={{
            position: 'absolute', top: p.top, right: p.right,
            background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)',
            borderRadius: 99, padding: '6px 14px',
            fontSize: 12, color: 'rgba(255,255,255,.65)',
            backdropFilter: 'blur(8px)',
            animation: `fadeUp .6s var(--ease-o) ${p.delay} both`,
            pointerEvents: 'none',
          }}>{p.text}</div>
        ))}

        {/* Main content */}
        <div style={{ maxWidth: 1040, margin: '0 auto', width: '100%', position: 'relative' }}>

          {/* Eyebrow — restrained */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(5,201,143,.1)', border: '1px solid rgba(5,201,143,.2)',
            borderRadius: 99, padding: '4px 14px', marginBottom: 24,
            animation: 'fadeUp .5s var(--ease-o) .1s both',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 8px var(--green)' }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(5,201,143,.85)', letterSpacing: '.07em', textTransform: 'uppercase' }}>
              Thiết bị tân trang · Kiểm định chất lượng
            </span>
          </div>

          {/* Headline — weight contrast heavy/thin */}
          <h1 style={{
            fontSize: 'clamp(36px, 5.5vw, 68px)',
            lineHeight: 1.08, letterSpacing: '-.04em',
            marginBottom: 20, maxWidth: 580,
            animation: 'fadeUp .6s var(--ease-o) .2s both',
          }}>
            <span style={{ fontWeight: 900, color: '#fff', display: 'block' }}>Công nghệ tốt</span>
            <span style={{ fontWeight: 300, color: 'rgba(255,255,255,.5)', display: 'block' }}>giá không cần cao</span>
          </h1>

          {/* Sub — wide */}
          <p style={{
            fontSize: 16, color: 'rgba(255,255,255,.45)', lineHeight: 1.75,
            maxWidth: 420, marginBottom: 44,
            animation: 'fadeUp .6s var(--ease-o) .32s both',
          }}>
            Laptop, điện thoại, máy tính bảng tân trang — đã kiểm tra kỹ,
            grade rõ ràng, bảo hành 30 ngày.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', animation: 'fadeUp .6s var(--ease-o) .44s both' }}>
            <a href="#products" style={{
              height: 46, padding: '0 28px', borderRadius: 10,
              background: 'var(--green)', color: 'var(--ink)',
              fontWeight: 700, fontSize: 14, fontFamily: 'inherit',
              display: 'inline-flex', alignItems: 'center', gap: 8,
              boxShadow: '0 6px 24px rgba(5,201,143,.45)',
              textDecoration: 'none',
              transition: 'transform .15s var(--spring), box-shadow .15s',
            }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.transform = 'translateY(-2px)'; el.style.boxShadow = '0 10px 32px rgba(5,201,143,.55)' }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.transform = ''; el.style.boxShadow = '0 6px 24px rgba(5,201,143,.45)' }}
            >Xem sản phẩm <span style={{ fontSize: 16 }}>→</span></a>
            <Link to="/orders/lookup" style={{
              height: 46, padding: '0 24px', borderRadius: 10,
              background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.12)',
              color: 'rgba(255,255,255,.8)', fontWeight: 500, fontSize: 14,
              display: 'inline-flex', alignItems: 'center',
              backdropFilter: 'blur(8px)', textDecoration: 'none',
              transition: 'background .15s, border-color .15s',
            }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(255,255,255,.12)'; el.style.borderColor = 'rgba(255,255,255,.2)' }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(255,255,255,.07)'; el.style.borderColor = 'rgba(255,255,255,.12)' }}
            >Tra cứu đơn hàng</Link>
          </div>

          {/* Scroll cue */}
          <div style={{
            position: 'absolute', bottom: -40, left: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
            animation: 'fadeIn 1s var(--ease-o) 1.5s both',
          }}>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', letterSpacing: '.06em', textTransform: 'uppercase' }}>Cuộn xuống</span>
            <div style={{
              width: 20, height: 32, border: '1px solid rgba(255,255,255,.18)', borderRadius: 10,
              display: 'flex', justifyContent: 'center', paddingTop: 6,
            }}>
              <div style={{ width: 3, height: 6, borderRadius: 3, background: 'rgba(255,255,255,.4)', animation: 'scrollDot 1.6s var(--ease-s) infinite' }} />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          STATS — scroll-reveal
      ════════════════════════════════════════════════════════ */}
      <section style={{ background: 'var(--surface)', borderBottom: '1px solid var(--line)' }}>
        <div ref={statsReveal.ref} style={{
          maxWidth: 1040, margin: '0 auto', padding: '48px 24px',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 24,
        }}>
          {[
            { n: `${products.length}+`, l: 'sản phẩm', sub: 'Luôn cập nhật' },
            { n: '30 ngày',  l: 'bảo hành', sub: 'Toàn bộ sản phẩm' },
            { n: '4 cấp độ', l: 'kiểm định', sub: 'A · B · C · Parts' },
            { n: '100%',     l: 'đã test', sub: 'Trước khi lên kệ' },
          ].map((s, i) => (
            <div key={s.l} style={{
              textAlign: 'center',
              opacity: statsReveal.visible ? 1 : 0,
              transform: statsReveal.visible ? 'none' : 'translateY(16px)',
              transition: `opacity .5s var(--ease-o) ${i * .08}s, transform .5s var(--ease-o) ${i * .08}s`,
            }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 32, letterSpacing: '-.03em', color: 'var(--ink)', lineHeight: 1 }}>{s.n}</div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)', marginTop: 4 }}>{s.l}</div>
              <div style={{ fontSize: 11, color: 'var(--ink3)', marginTop: 2 }}>{s.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          PRODUCT GRID
      ════════════════════════════════════════════════════════ */}
      <div id="products">

        {/* Filter bar — sticky after hero */}
        <div style={{
          background: 'rgba(248,250,251,.95)', backdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--line)', position: 'sticky', top: 52, zIndex: 100,
        }}>
          <div style={{ maxWidth: 1040, margin: '0 auto', padding: '10px 24px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: '1 1 180px' }}>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none"
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <circle cx="5.5" cy="5.5" r="4" stroke="var(--ink3)" strokeWidth="1.4"/>
                <path d="M9 9L11.5 11.5" stroke="var(--ink3)" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              <input placeholder="Tìm sản phẩm…" value={search} onChange={e => setSearch(e.target.value)}
                style={{ width: '100%', padding: '7px 10px 7px 28px', borderRadius: 8, border: '1px solid var(--line)', fontSize: 13, background: 'var(--bg)', outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => { e.target.style.borderColor = 'var(--green)'; e.target.style.boxShadow = '0 0 0 3px rgba(5,201,143,.13)' }}
                onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none' }}
              />
            </div>

            {/* Category chips */}
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {CATS.map(c => {
                const active = cat === c.v
                return (
                  <button key={c.v} onClick={() => setCat(c.v)} style={{
                    padding: '5px 12px', borderRadius: 99,
                    border: `1px solid ${active ? 'var(--green)' : 'var(--line)'}`,
                    background: active ? 'var(--green)' : 'transparent',
                    color: active ? 'var(--ink)' : 'var(--ink2)',
                    fontSize: 12, fontWeight: active ? 600 : 400,
                    cursor: 'pointer', fontFamily: 'inherit',
                    boxShadow: active ? 'var(--z-green)' : 'none',
                    transition: 'all .15s var(--spring)',
                    transform: active ? 'scale(1.04)' : 'scale(1)',
                  }}>{c.l}</button>
                )
              })}
            </div>

            <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
              {[{ v: grade, s: setGrade, o: GRADES }, { v: sort, s: setSort, o: SORTS }].map((sel, i) => (
                <select key={i} value={sel.v} onChange={e => sel.s(e.target.value)}
                  style={{ padding: '5px 10px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 12, background: 'var(--bg)', cursor: 'pointer', outline: 'none', color: 'var(--ink)' }}>
                  {sel.o.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                </select>
              ))}
            </div>

            <span style={{ fontSize: 11, color: 'var(--ink3)', fontFamily: "'JetBrains Mono', monospace", whiteSpace: 'nowrap' }}>{list.length} kq</span>
          </div>
        </div>

        {/* Grid */}
        <main style={{ padding: '32px 24px 80px', maxWidth: 1040, margin: '0 auto' }}>
          <div ref={gridReveal.ref} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : list.map((p, i) => <Card key={p.id} p={p} i={i} visible={gridReveal.visible} />)
            }
          </div>
          {!loading && list.length === 0 && (
            <div style={{ textAlign: 'center', padding: '64px 0' }}>
              <div style={{ fontSize: 48, opacity: .3, marginBottom: 16 }}>📦</div>
              <p style={{ fontWeight: 600, color: 'var(--ink)', marginBottom: 8 }}>Không tìm thấy sản phẩm</p>
              <p style={{ fontSize: 13, color: 'var(--ink2)' }}>Thử thay đổi bộ lọc</p>
            </div>
          )}
        </main>
      </div>

      {/* ═══════════════════════════════════════════════════════
          TRUST SECTION — scroll-reveal stagger
      ════════════════════════════════════════════════════════ */}
      <section style={{ background: 'var(--surface)', borderTop: '1px solid var(--line)', padding: '64px 24px' }}>
        <div style={{ maxWidth: 1040, margin: '0 auto' }}>
          <div ref={trustReveal.ref} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24 }}>
            {[
              { icon: '🛡', title: 'Bảo hành 30 ngày', desc: 'Đổi trả miễn phí trong vòng 30 ngày nếu có lỗi kỹ thuật.' },
              { icon: '🔍', title: 'Kiểm tra kỹ trước khi bán', desc: 'Mỗi thiết bị qua quy trình kiểm tra 20 điểm trước khi lên kệ.' },
              { icon: '🚚', title: 'Giao hàng toàn quốc', desc: 'Ship nhanh 2–3 ngày làm việc. Miễn phí ship đơn từ 500K.' },
              { icon: '♻️', title: 'Thân thiện môi trường', desc: 'Tái sử dụng thiết bị giảm rác thải điện tử, bảo vệ hành tinh.' },
            ].map((item, i) => (
              <div key={item.title} style={{
                padding: '20px',
                border: '1px solid var(--line)', borderRadius: 14,
                opacity: trustReveal.visible ? 1 : 0,
                transform: trustReveal.visible ? 'none' : 'translateY(20px)',
                transition: `opacity .5s var(--ease-o) ${i * .1}s, transform .5s var(--ease-o) ${i * .1}s`,
              }}>
                <div style={{ fontSize: 24, marginBottom: 10 }}>{item.icon}</div>
                <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)', marginBottom: 6 }}>{item.title}</p>
                <p style={{ fontSize: 13, color: 'var(--ink2)', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scroll-dot + shimmer animations */}
      <style>{`
        @keyframes scrollDot {
          0%   { transform: translateY(0); opacity: 1; }
          80%  { transform: translateY(10px); opacity: 0; }
          81%  { transform: translateY(0); opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
      `}</style>
    </div>
  )
}

/* ─── Skeleton Card ─────────────────────────────────────── */
function SkeletonCard() {
  const sh = {
    background: 'linear-gradient(90deg, var(--line) 25%, var(--lift) 50%, var(--line) 75%)',
    backgroundSize: '800px 100%',
    animation: 'shimmer 1.4s ease-in-out infinite',
    borderRadius: 6,
  }
  return (
    <div style={{ background: 'var(--surface)', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--line)' }}>
      <div style={{ aspectRatio: '16/10', ...sh, borderRadius: 0 }} />
      <div style={{ padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ height: 13, width: '85%', ...sh }} />
        <div style={{ height: 13, width: '60%', ...sh }} />
        <div style={{ height: 6, width: '100%', ...sh, marginTop: 4 }} />
        <div style={{ height: 11, width: '40%', ...sh }} />
      </div>
    </div>
  )
}

/* ─── Product Card ──────────────────────────────────────── */
function Card({ p, i, visible }: { p: Product; i: number; visible: boolean }) {
  const [hov, setHov]     = useState(false)
  const [tilt, setTilt]   = useState({ x: 0, y: 0 })
  const cardRef = useRef<HTMLDivElement>(null)
  const sold = p.stock === 0
  const low  = !sold && p.stock <= 3
  const batC = (p.battery ?? 0) >= 80 ? 'var(--green)' : (p.battery ?? 0) >= 50 ? 'var(--yellow)' : 'var(--red)'

  /* 3D tilt on mouse move */
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (sold || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = ((e.clientY - rect.top)  / rect.height - .5) * -10
    const y = ((e.clientX - rect.left) / rect.width  - .5) *  10
    setTilt({ x, y })
  }

  return (
    <Link to={`/product/${p.id}`} style={{ display: 'block', textDecoration: 'none' }}>
      <div ref={cardRef}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => { setHov(false); setTilt({ x: 0, y: 0 }) }}
        onMouseMove={handleMouseMove}
        style={{
          background: 'var(--surface)',
          borderRadius: 16, overflow: 'hidden',
          border: `1px solid ${hov && !sold ? 'rgba(5,201,143,.3)' : 'var(--line)'}`,
          boxShadow: hov && !sold ? 'var(--z4)' : 'var(--z1)',
          transform: hov && !sold
            ? `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-6px)`
            : 'perspective(600px) rotateX(0) rotateY(0) translateY(0)',
          transition: hov ? 'transform .08s, box-shadow .15s, border-color .15s' : 'transform .4s var(--spring), box-shadow .3s, border-color .3s',
          opacity: (sold ? .55 : 1) * (visible ? 1 : 0),
          animation: visible ? `fadeUp .5s var(--ease-o) ${i * .03}s both` : 'none',
        }}
      >
        {/* Image */}
        <div style={{ position: 'relative', aspectRatio: '16/10', overflow: 'hidden' }}>
          {imageUrl(p.image)
            ? <img src={imageUrl(p.image)!} alt={p.name} style={{
                width: '100%', height: '100%', objectFit: 'cover',
                transform: hov && !sold ? 'scale(1.06)' : 'scale(1)',
                transition: 'transform .4s var(--ease-o)',
              }} />
            : <div style={{ width: '100%', height: '100%', background: 'var(--lift)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, opacity: .4 }}>
                {p.category === 'laptop' ? '💻' : p.category === 'dien-thoai' ? '📱' : p.category === 'may-tinh-bang' ? '📟' : '🎧'}
              </div>
          }
          {/* Vignette */}
          <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(to top, rgba(10,46,58,.44) 0%, transparent 55%)' }} />
          {/* Gloss */}
          <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(145deg, rgba(255,255,255,.1) 0%, transparent 45%)' }} />

          <div style={{ position: 'absolute', top: 8, left: 8 }}><GradeBadge grade={p.grade} /></div>

          {low && <div style={{ position: 'absolute', top: 8, right: 8, background: 'var(--yellow-bg)', border: '1px solid rgba(245,183,49,.35)', color: 'var(--grade-B-c)', borderRadius: 99, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>còn {p.stock}</div>}

          {!sold && (
            <div style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(10,46,58,.7)', backdropFilter: 'blur(8px)', color: '#fff', borderRadius: 6, padding: '3px 9px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 12 }}>
              {formatMoney(p.price)}
            </div>
          )}

          {sold && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(10,46,58,.48)', backdropFilter: 'blur(3px)' }}>
              <span style={{ background: 'var(--red)', color: '#fff', borderRadius: 6, padding: '6px 16px', fontWeight: 700, fontSize: 12 }}>Hết hàng</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: '12px 14px 14px' }}>
          <p style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.45, color: 'var(--ink)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: '2.9em', marginBottom: 10 }}>
            {p.name}
          </p>

          {p.battery !== null && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 10, color: 'var(--ink3)', fontWeight: 500 }}>Pin</span>
                <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: batC }}>{p.battery}%</span>
              </div>
              <div style={{ height: 4, background: 'var(--line)', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${p.battery}%`, background: batC, borderRadius: 99, transition: 'width .5s var(--ease-o)' }} />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid rgba(10,46,58,.06)' }}>
            <span style={{ fontSize: 10, color: 'var(--ink3)', fontFamily: "'JetBrains Mono', monospace" }}>{!sold ? `${p.stock} còn` : '—'}</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: hov && !sold ? 'var(--green)' : 'transparent', transition: 'color .15s' }}>Xem →</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
