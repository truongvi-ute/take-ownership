import { useEffect, useState } from 'react'
import { getProducts, createProduct, updateProduct, formatMoney, imageUrl, GRADE_LABEL, GRADE_COLOR, type Product } from '../api'

const EMPTY: Omit<Product, 'id'> = {
  name: '', category: 'Laptop', grade: 'A', battery: null,
  price: 0, stock: 0, description: '', image: null
}

const CATEGORIES: Product['category'][] = ['Laptop', 'Phone', 'Tablet', 'Accessory']
const GRADES: Product['grade'][] = ['A', 'B', 'C', 'Parts']

type FormData = Omit<Product, 'id'>

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function load() {
    getProducts().then(setProducts)
  }

  useEffect(() => { load() }, [])

  function openNew() {
    setEditing(null)
    setForm(EMPTY)
    setError('')
    setShowForm(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    const { id: _id, ...rest } = p
    setForm(rest)
    setError('')
    setShowForm(true)
  }

  function set(key: keyof FormData, value: unknown) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('Name is required'); return }
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        battery: form.category === 'Accessory' ? null : (form.battery ?? null),
        price: Number(form.price),
        stock: Number(form.stock),
        image: form.image || null,
      }
      if (editing) {
        await updateProduct(editing.id, payload)
      } else {
        await createProduct(payload)
      }
      setShowForm(false)
      load()
    } catch {
      setError('Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.3rem' }}>Products</h1>
        <button onClick={openNew} style={{
          background: 'var(--brand-primary)', color: 'var(--brand-ink)',
          border: 'none', borderRadius: 8, padding: '8px 20px', fontWeight: 700, cursor: 'pointer'
        }}>+ Add product</button>
      </div>

      <div style={{ background: 'var(--panel)', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: '#f0f4f5', textAlign: 'left' }}>
              {['Photo','Name','Category','Grade','Battery','Price','Stock',''].map(h => (
                <th key={h} style={{ padding: '10px 14px', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={{ borderTop: '1px solid #e0e9ec' }}>
                <td style={{ padding: '10px 14px' }}>
                  {imageUrl(p.image)
                    ? <img src={imageUrl(p.image)!} alt="" style={{ width: 48, height: 42, objectFit: 'cover', borderRadius: 6 }} />
                    : <div style={{ width: 48, height: 42, background: '#e0e9ec', borderRadius: 6 }} />
                  }
                </td>
                <td style={{ padding: '10px 14px', fontWeight: 600 }}>{p.name}</td>
                <td style={{ padding: '10px 14px' }}>{p.category}</td>
                <td style={{ padding: '10px 14px' }}>
                  <span style={{ background: GRADE_COLOR[p.grade], color: '#073B4C', borderRadius: 4, padding: '2px 8px', fontSize: '0.75rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
                    {p.grade} — {GRADE_LABEL[p.grade]}
                  </span>
                </td>
                <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace' }}>
                  {p.battery !== null ? `${p.battery}%` : '—'}
                </td>
                <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(p.price)}</td>
                <td style={{ padding: '10px 14px', fontFamily: 'JetBrains Mono, monospace' }}>
                  {p.stock === 0
                    ? <span style={{ color: '#EF476F', fontWeight: 600 }}>Sold out</span>
                    : p.stock
                  }
                </td>
                <td style={{ padding: '10px 14px' }}>
                  <button onClick={() => openEdit(p)} style={{
                    background: 'none', border: '1px solid #cdd8db', borderRadius: 6,
                    padding: '4px 12px', cursor: 'pointer', fontSize: '0.85rem'
                  }}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(7,59,76,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: 'var(--panel)', borderRadius: 14, padding: 28, width: 460, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 8px 32px rgba(7,59,76,.2)' }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: 18 }}>{editing ? 'Edit product' : 'New product'}</h2>

            {([
              ['Name *', 'name', 'text'],
            ] as [string, keyof FormData, string][]).map(([label, key, type]) => (
              <div key={key} style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.85rem' }}>{label}</label>
                <input type={type} value={String(form[key] ?? '')}
                  onChange={e => set(key, e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #cdd8db', fontFamily: 'inherit' }} />
              </div>
            ))}

            <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.85rem' }}>Category</label>
                <select value={form.category} onChange={e => set('category', e.target.value as Product['category'])}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #cdd8db', fontFamily: 'inherit' }}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.85rem' }}>Grade</label>
                <select value={form.grade} onChange={e => set('grade', e.target.value as Product['grade'])}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #cdd8db', fontFamily: 'inherit' }}>
                  {GRADES.map(g => <option key={g} value={g}>{g} — {GRADE_LABEL[g]}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.85rem' }}>Price (VND)</label>
                <input type="number" value={form.price}
                  onChange={e => set('price', Number(e.target.value))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #cdd8db', fontFamily: 'JetBrains Mono, monospace' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.85rem' }}>Stock</label>
                <input type="number" value={form.stock}
                  onChange={e => set('stock', Number(e.target.value))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #cdd8db', fontFamily: 'JetBrains Mono, monospace' }} />
              </div>
            </div>

            {form.category !== 'Accessory' && (
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.85rem' }}>Battery %</label>
                <input type="number" min={0} max={100} value={form.battery ?? ''}
                  onChange={e => set('battery', e.target.value === '' ? null : Number(e.target.value))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #cdd8db', fontFamily: 'JetBrains Mono, monospace' }} />
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.85rem' }}>Description</label>
              <textarea value={form.description ?? ''} onChange={e => set('description', e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #cdd8db', fontFamily: 'inherit', resize: 'vertical' }} />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.85rem' }}>Image path (e.g. macbook-air-m1.jpg)</label>
              <input type="text" value={form.image ?? ''}
                onChange={e => set('image', e.target.value || null)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 7, border: '1px solid #cdd8db', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }} />
            </div>

            {error && <div style={{ color: '#EF476F', marginBottom: 12, fontSize: '0.85rem' }}>{error}</div>}

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowForm(false)}
                style={{ background: 'none', border: '1px solid #cdd8db', borderRadius: 8, padding: '8px 20px', cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                style={{ background: 'var(--brand-primary)', color: 'var(--brand-ink)', border: 'none', borderRadius: 8, padding: '8px 24px', fontWeight: 700, cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
