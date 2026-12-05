import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart'

export default function Header() {
  const { items } = useCart()
  const count = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <header style={{
      background: 'var(--panel)', padding: '12px 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      boxShadow: '0 1px 4px rgba(7,59,76,.08)'
    }}>
      <Link to="/" style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--brand-ink)' }}>
        Take Ownership
      </Link>
      <nav style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <Link to="/">Store</Link>
        <Link to="/admin/products">Admin</Link>
        <Link to="/cart" style={{
          background: 'var(--brand-primary)', color: 'var(--brand-ink)',
          borderRadius: 8, padding: '6px 14px', fontWeight: 600
        }}>
          Cart {count > 0 && <span>({count})</span>}
        </Link>
      </nav>
    </header>
  )
}
