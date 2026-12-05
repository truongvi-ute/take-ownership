import { useEffect, useState } from 'react'
import { adminGetOrders, adminUpdateOrderStatus, formatMoney, type Order } from '../api'

const STATUSES: Order['status'][] = ['New', 'Shipping', 'Completed', 'Cancelled']

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  New:       { bg: '#118AB222', text: '#118AB2' },
  Shipping:  { bg: '#FFC14533', text: '#9a6f00' },
  Completed: { bg: '#06D6A022', text: '#059669' },
  Cancelled: { bg: '#EF476F22', text: '#EF476F' },
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [updating, setUpdating] = useState<number | null>(null)

  const load = () => adminGetOrders().then(setOrders)
  useEffect(() => { load() }, [])

  async function handleStatusChange(orderId: number, newStatus: Order['status']) {
    setUpdating(orderId)
    try {
      await adminUpdateOrderStatus(orderId, newStatus)
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update status')
    } finally {
      setUpdating(null)
    }
  }

  // Summary stats
  const total_revenue = orders
    .filter(o => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.total, 0)
  const lowStock_count = 0 // shown in products page

  return (
    <main style={{ padding: 24, maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 8 }}>Orders</h1>

      {/* Summary bar */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: 'Total orders', value: orders.length, mono: false },
          { label: 'Revenue (excl. cancelled)', value: formatMoney(total_revenue), mono: true },
          { label: 'Active', value: orders.filter(o => o.status !== 'Cancelled').length, mono: false },
        ].map(s => (
          <div key={s.label} style={{
            background: 'var(--panel, #fff)', borderRadius: 10, padding: '12px 20px',
            boxShadow: '0 1px 4px rgba(7,59,76,.07)', flex: '1 1 180px'
          }}>
            <div style={{ fontSize: '0.78rem', color: '#5a7a85', marginBottom: 4 }}>{s.label}</div>
            <div style={{
              fontWeight: 700, fontSize: '1.15rem',
              fontFamily: s.mono ? 'JetBrains Mono, monospace' : 'inherit'
            }}>{s.value}</div>
          </div>
        ))}
      </div>

      {orders.length === 0
        ? <p style={{ color: '#5a7a85' }}>No orders yet.</p>
        : (
          <div style={{ background: 'var(--panel, white)', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f0f4f5' }}>
                  {['Order code', 'Customer', 'Phone', 'Total', 'Status', 'Date'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, fontSize: '0.85rem', color: '#5a7a85' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(o => {
                  const sc = STATUS_COLOR[o.status] ?? { bg: '#ccc3', text: '#333' }
                  return (
                    <tr key={o.id} style={{ borderTop: '1px solid #f0f4f5' }}>
                      <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, fontSize: '0.9rem', color: 'var(--brand-primary, #06D6A0)' }}>
                        {o.code}
                      </td>
                      <td style={{ padding: '10px 14px' }}>{o.customer_name}</td>
                      <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>{o.customer_phone}</td>
                      <td style={{ padding: '10px 14px', fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(o.total)}</td>
                      <td style={{ padding: '10px 14px' }}>
                        <select
                          value={o.status}
                          disabled={updating === o.id}
                          onChange={e => handleStatusChange(o.id, e.target.value as Order['status'])}
                          style={{
                            background: sc.bg, color: sc.text,
                            border: 'none', borderRadius: 6, padding: '4px 10px',
                            fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer',
                            fontFamily: 'inherit', outline: 'none',
                            opacity: updating === o.id ? 0.6 : 1,
                          }}
                        >
                          {STATUSES.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '10px 14px', fontSize: '0.85rem', color: '#5a7a85' }}>
                        {new Date(o.created_at).toLocaleDateString('vi-VN')}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      }
    </main>
  )
}
