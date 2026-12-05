import { useEffect, useState } from 'react'
import { adminGetOrders, formatMoney, type Order } from '../api'

const STATUS_COLOR: Record<string, string> = {
  New: '#118AB2', Shipping: '#FFC145', Completed: '#06D6A0', Cancelled: '#EF476F'
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => { adminGetOrders().then(setOrders) }, [])

  return (
    <main style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 20 }}>Orders</h1>

      {orders.length === 0
        ? <p style={{ color: '#5a7a85' }}>No orders yet.</p>
        : (
          <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--panel, white)', borderRadius: 10, overflow: 'hidden', boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
            <thead>
              <tr style={{ background: '#f0f4f5' }}>
                {['Order code', 'Customer', 'Phone', 'Total', 'Status', 'Date'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, fontSize: '0.85rem', color: '#5a7a85' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id} style={{ borderTop: '1px solid #f0f4f5' }}>
                  <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, fontSize: '0.9rem' }}>{o.code}</td>
                  <td style={{ padding: '10px 14px' }}>{o.customer_name}</td>
                  <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>{o.customer_phone}</td>
                  <td style={{ padding: '10px 14px', fontWeight: 600 }}>{formatMoney(o.total)}</td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{
                      background: STATUS_COLOR[o.status] + '22',
                      color: STATUS_COLOR[o.status],
                      borderRadius: 6, padding: '3px 10px', fontWeight: 600, fontSize: '0.8rem'
                    }}>{o.status}</span>
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: '0.85rem', color: '#5a7a85' }}>
                    {new Date(o.created_at).toLocaleDateString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
    </main>
  )
}
