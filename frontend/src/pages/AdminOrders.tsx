import { useEffect, useState } from 'react'
import { getOrders, formatMoney, type Order } from '../api'

const STATUS_COLOR: Record<string, string> = {
  New: '#118AB2',
  Shipping: '#FFC145',
  Completed: '#06D6A0',
  Cancelled: '#EF476F',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => { getOrders().then(setOrders) }, [])

  return (
    <main style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.3rem', marginBottom: 20 }}>Orders</h1>

      {orders.length === 0
        ? <p style={{ color: '#5a7a85' }}>No orders yet.</p>
        : (
          <div style={{ background: 'var(--panel)', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#f0f4f5', textAlign: 'left' }}>
                  {['Order code','Customer','Phone','Total','Status','Date'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={{ borderTop: '1px solid #e0e9ec' }}>
                    <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: 'var(--brand-primary)' }}>
                      {o.code}
                    </td>
                    <td style={{ padding: '10px 14px' }}>{o.customer_name}</td>
                    <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>{o.customer_phone}</td>
                    <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(o.total)}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <span style={{
                        background: STATUS_COLOR[o.status] ?? '#cdd8db',
                        color: o.status === 'Shipping' || o.status === 'Completed' ? '#073B4C' : '#fff',
                        borderRadius: 6, padding: '3px 10px', fontSize: '0.8rem', fontWeight: 700
                      }}>
                        {o.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: '0.85rem', color: '#5a7a85' }}>
                      {new Date(o.created_at).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }
    </main>
  )
}
