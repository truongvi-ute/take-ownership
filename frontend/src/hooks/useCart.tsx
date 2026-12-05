import React, { createContext, useContext, useState, useEffect } from 'react'
import type { Product } from '../api'

interface CartItem { product: Product; quantity: number }

interface CartCtx {
  items: CartItem[]
  add: (product: Product, qty: number) => void
  update: (productId: string, qty: number) => void
  remove: (productId: string) => void
  clear: () => void
  subtotal: number
}

const KEY = 'takeown_cart'
const CartContext = createContext<CartCtx | null>(null)

function load(): CartItem[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)

  /* Persist on every change */
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items))
  }, [items])

  const add = (product: Product, qty: number) =>
    setItems(prev => {
      const ex = prev.find(i => i.product.id === product.id)
      if (ex) return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + qty } : i)
      return [...prev, { product, quantity: qty }]
    })

  const update = (productId: string, qty: number) => {
    if (qty <= 0) { remove(productId); return }
    setItems(prev => prev.map(i => i.product.id === productId ? { ...i, quantity: qty } : i))
  }

  const remove = (productId: string) =>
    setItems(prev => prev.filter(i => i.product.id !== productId))

  const clear = () => setItems([])

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, add, update, remove, clear, subtotal }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}
