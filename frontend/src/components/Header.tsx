import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../hooks/useCart'

/**
 * 2026 Navbar pattern:
 * – Starts transparent over hero
 * – Morphs to floating glass pill on scroll
 * – Active link: sliding indicator, not bold weight alone
 */
export default function Header() {
  const { items }     = useCart()
  const count         = items.reduce((s, i) => s + i.quantity, 0)
  const { pathname }  = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Only transparent on the home page hero */
  const isHome      = pathname === '/'
  const transparent = isHome && !scrolled

  const NavLink = ({ to, label, exact = false }: { to: string; label: string; exact?: boolean }) => {
    const active = exact ? pathname === to : pathname.startsWith(to)
    return (
      <Link to={to} style={{
        fontSize: 13, fontWeight: active ? 600 : 400,
        color: transparent ? (active ? '#fff' : 'rgba(255,255,255,.65)') : (active ? 'var(--ink)' : 'var(--ink2)'),
        padding: '4px 2px',
        position: 'relative',
        transition: 'color .2s',
        whiteSpace: 'nowrap',
        letterSpacing: active ? '-.01em' : '0',
      }}>
        {label}
        <span style={{
          position: 'absolute', bottom: -1, left: 0, right: 0, height: 2,
          background: active ? (transparent ? 'rgba(255,255,255,.8)' : 'var(--green)') : 'transparent',
          borderRadius: 99, transition: 'background .2s, transform .2s',
          transform: active ? 'scaleX(1)' : 'scaleX(0)',
          transformOrigin: 'left',
        }} />
      </Link>
    )
  }

  return (
    /* Wrapper — full width, no bg, just for sticky positioning */
    <div style={{
      position: 'sticky', top: 0, zIndex: 200,
      padding: scrolled ? '8px 20px' : '0',
      transition: 'padding .35s cubic-bezier(.4,0,.2,1)',
      pointerEvents: 'none',
    }}>
      <header style={{
        pointerEvents: 'all',
        height: 52,
        /* Floating pill when scrolled, edge-to-edge when not */
        borderRadius: scrolled ? 99 : 0,
        maxWidth: scrolled ? 900 : '100%',
        margin: '0 auto',

        /* Transparent → glass morphism */
        background: transparent
          ? 'transparent'
          : scrolled
            ? 'rgba(248,250,251,.88)'
            : 'rgba(248,250,251,.96)',
        backdropFilter: transparent ? 'none' : 'blur(20px) saturate(170%)',
        WebkitBackdropFilter: transparent ? 'none' : 'blur(20px) saturate(170%)',
        boxShadow: transparent ? 'none' : scrolled
          ? '0 4px 24px rgba(10,46,58,.12), 0 0 0 1px rgba(10,46,58,.06)'
          : '0 1px 0 var(--line)',
        border: scrolled ? '1px solid rgba(10,46,58,.07)' : 'none',

        display: 'flex', alignItems: 'center',
        padding: '0 24px', gap: 0,
        transition: 'background .35s, backdrop-filter .35s, box-shadow .35s, border-radius .35s, max-width .35s, border .35s',
      }}>

        {/* Logo */}
        <Link to="/" style={{
          flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8,
          marginRight: 32, textDecoration: 'none',
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: 'linear-gradient(135deg, var(--green), var(--green-dk))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, flexShrink: 0,
            boxShadow: '0 2px 8px rgba(5,201,143,.4)',
          }}>♻</div>
          <span style={{
            fontWeight: 800, fontSize: 14, letterSpacing: '-.03em',
            color: transparent ? '#fff' : 'var(--ink)',
            transition: 'color .2s',
          }}>TakeOwn</span>
        </Link>

        {/* Store nav */}
        <nav style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <NavLink to="/" label="Cửa hàng" exact />
          <NavLink to="/orders/lookup" label="Đơn của tôi" />
        </nav>

        {/* Divider */}
        <div style={{ width: 1, height: 16, background: transparent ? 'rgba(255,255,255,.2)' : 'var(--line)', margin: '0 20px', flexShrink: 0, transition: 'background .2s' }} />

        {/* Admin nav */}
        <nav style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: transparent ? 'rgba(255,255,255,.35)' : 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.07em', transition: 'color .2s' }}>Admin</span>
          <NavLink to="/admin" label="Tổng quan" exact />
          <NavLink to="/admin/products" label="Sản phẩm" />
          <NavLink to="/admin/orders" label="Đơn hàng" />
        </nav>

        <div style={{ flex: 1 }} />

        {/* Cart */}
        <Link to="/cart" style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          height: 32,
          background: count > 0
            ? 'var(--green)'
            : transparent ? 'rgba(255,255,255,.12)' : 'transparent',
          color: count > 0 ? 'var(--ink)' : transparent ? 'rgba(255,255,255,.85)' : 'var(--ink2)',
          border: count > 0 ? 'none'
            : transparent ? '1px solid rgba(255,255,255,.2)' : '1px solid var(--line)',
          borderRadius: 8, padding: '0 14px',
          fontWeight: 600, fontSize: 13,
          boxShadow: count > 0 ? 'var(--z-green)' : 'none',
          transition: 'all .2s var(--spring)',
          flexShrink: 0, textDecoration: 'none',
        }}>
          <span style={{ fontSize: 13 }}>🛒</span>
          <span>Giỏ</span>
          {count > 0 && (
            <span style={{
              height: 16, minWidth: 16, padding: '0 4px',
              background: 'var(--ink)', color: 'var(--green)',
              borderRadius: 99, fontSize: 10, fontWeight: 800,
              fontFamily: 'var(--mono)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: 'pop .3s var(--spring)',
            }}>{count}</span>
          )}
        </Link>
      </header>
    </div>
  )
}
