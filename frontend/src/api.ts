const BASE = '/api'

export interface Product {
  id: number
  name: string
  category: 'Laptop' | 'Phone' | 'Tablet' | 'Accessory'
  grade: 'A' | 'B' | 'C' | 'Parts'
  battery: number | null
  price: number
  stock: number
  description: string | null
  image: string | null
}

export interface OrderLine {
  product_id: number
  product_name: string
  unit_price: number
  quantity: number
}

export interface Order {
  id: number
  code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  shipping_fee: number
  total: number
  status: 'New' | 'Shipping' | 'Completed' | 'Cancelled'
  created_at: string
  lines: OrderLine[]
}

export interface OrderIn {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  lines: { product_id: number; quantity: number }[]
}

// Products
export const getProducts = (params?: { search?: string; category?: string; grade?: string }) =>
  fetch(`${BASE}/products?${new URLSearchParams(params as Record<string,string>)}`).then(r => r.json() as Promise<Product[]>)

export const getProduct = (id: number) =>
  fetch(`${BASE}/products/${id}`).then(r => r.json() as Promise<Product>)

export const createProduct = (data: Omit<Product, 'id'>) =>
  fetch(`${BASE}/products`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json())

export const updateProduct = (id: number, data: Omit<Product, 'id'>) =>
  fetch(`${BASE}/products/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json())

// Orders
export const getOrders = () =>
  fetch(`${BASE}/orders`).then(r => r.json() as Promise<Order[]>)

export const createOrder = (data: OrderIn) =>
  fetch(`${BASE}/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(async r => {
    if (!r.ok) { const err = await r.json(); throw new Error(err.detail || 'Order failed') }
    return r.json()
  })

// Helpers
export const formatMoney = (vnd: number) =>
  vnd.toLocaleString('vi-VN').replace(/\./g, '.') + ' ₫'

export const imageUrl = (path: string | null) =>
  path ? `/images/${path.replace(/^(images\/|seed\/images\/)/, '')}` : null

export const GRADE_LABEL: Record<string, string> = {
  A: 'Like new', B: 'Light wear', C: 'Visible wear', Parts: 'For parts'
}

export const GRADE_COLOR: Record<string, string> = {
  A: '#06D6A0', B: '#FFC145', C: '#F78C6B', Parts: '#EF476F'
}
