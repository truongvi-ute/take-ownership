import { useEffect, useState } from 'react'
import { adminGetProducts, adminCreateProduct, adminUpdateProduct, formatMoney, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'

const GRADES = ['A', 'B', 'C', 'Parts']
const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien']
const CAT_LABEL: Record<string, string> = {
  'laptop': 'Laptop', 'dien-thoai': 'Điện thoại', 'may-tinh-bang': 'Máy tính bảng', 'phu-kien': 'Phụ kiện'
}

const empty = (): Omit<Product, 'id'> => ({
  name: '', category: 'laptop', grade: 'A', battery: null,
  price: 0, stock: 0, description: '', image: null
})

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [editing, setEditing] = useState<Product | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState<Omit<Product, 'id'>>(empty())
  const [saving, setSaving] = useState(false)

  const load = () => adminGetProducts().then(setProducts)
  useEffect(() => { load() }, [])

  const startCreate = () => { setForm(empty()); setEditing(null); setCreating(true) }
  const startEdit = (p: Product) => { setForm({ name: p.name, category: p.category, grade: p.grade, battery: p.battery, price: p.price, stock: p.stock, description: p.description, image: p.image }); setEditing(p); setCreating(false) }
  const cancel = () => { setEditing(null); setCreating(false) }

  const save = async () => {
    setSaving(true)
    try {
      if (editing) await adminUpdateProduct(editing.id, form)
      else await adminCreateProduct(form)
      await load()
      cancel()
    } finally { setSaving(false) }
  }

  const needsBattery = ['laptop', 'dien-thoai', 'may-tinh-bang'].includes(form.category)

  const FormField = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.85rem' }}>{label}</label>
      {children}
    </div>
  )

  const inp = (style?: React.CSSProperties) => ({
    style: { width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cdd8db', fontFamily: 'inherit', boxSizing: 'border-box' as const, ...style }
  })

  return (
    <main style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Products</h1>
        {!creating && !editing && (
          <button onClick={startCreate}
            style={{ background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 8, padding: '8px 20px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
            + Add product
          </button>
        )}
      </div>

      {(creating || editing) && (
        <div style={{ background: 'var(--panel, white)', borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: '0 2px 8px rgba(7,59,76,.08)' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>{creating ? 'New product' : `Edit: ${editing?.name}`}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
            <FormField label="Name">
              <input {...inp()} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </FormField>
            <FormField label="Category">
              <select {...inp()} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value, battery: ['laptop','dien-thoai','may-tinh-bang'].includes(e.target.value) ? (f.battery ?? 100) : null }))}>
                {CATEGORIES.map(c => <option key={c} value={c}>{CAT_LABEL[c]}</option>)}
              </select>
            </FormField>
            <FormField label="Grade">
              <select {...inp()} value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value as Product['grade'] }))}>
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </FormField>
            {needsBattery && (
              <FormField label="Battery %">
                <input {...inp()} type="number" min={0} max={100} value={form.battery ?? ''} onChange={e => setForm(f => ({ ...f, battery: e.target.value ? Number(e.target.value) : null }))} />
              </FormField>
            )}
            <FormField label="Price (VND)">
              <input {...inp()} type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} />
            </FormField>
            <FormField label="Stock">
              <input {...inp()} type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))} />
            </FormField>
          </div>
          <FormField label="Description">
            <textarea {...inp()} value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
          </FormField>
          <FormField label="Image path (e.g. images/macbook-air-m1.jpg)">
            <input {...inp()} value={form.image || ''} onChange={e => setForm(f => ({ ...f, image: e.target.value || null }))} />
          </FormField>
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button onClick={save} disabled={saving}
              style={{ background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 8, padding: '8px 24px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button onClick={cancel}
              style={{ background: 'none', border: '1px solid #cdd8db', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontFamily: 'inherit' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--panel, white)', borderRadius: 10, overflow: 'hidden', boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
        <thead>
          <tr style={{ background: '#f0f4f5' }}>
            {['Name', 'Category', 'Grade', 'Battery', 'Price', 'Stock', ''].map(h => (
              <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, fontSize: '0.85rem', color: '#5a7a85' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id} style={{ borderTop: '1px solid #f0f4f5' }}>
              <td style={{ padding: '10px 14px', fontWeight: 600 }}>{p.name}</td>
              <td style={{ padding: '10px 14px', fontSize: '0.85rem', color: '#5a7a85' }}>{CAT_LABEL[p.category] || p.category}</td>
              <td style={{ padding: '10px 14px' }}><GradeBadge grade={p.grade} /></td>
              <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}>{p.battery !== null ? `${p.battery}%` : '—'}</td>
              <td style={{ padding: '10px 14px', fontWeight: 600 }}>{formatMoney(p.price)}</td>
              <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace' }}>{p.stock}</td>
              <td style={{ padding: '10px 14px' }}>
                <button onClick={() => startEdit(p)}
                  style={{ background: 'none', border: '1px solid #cdd8db', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.85rem' }}>
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
