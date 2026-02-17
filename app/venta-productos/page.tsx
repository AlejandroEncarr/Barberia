"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { ShoppingCart, DollarSign, Plus, Trash2, Package } from "lucide-react"
import { toast } from "@/hooks/use-toast"

type Product = {
  id: string
  nombre: string
  precio_venta: number
  stock: number
}

async function fetchJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init)
  const json = await res.json().catch(() => ({}))

  if (!res.ok) {
    const msg =
      json && typeof json === "object" && "error" in json && typeof (json as any).error === "string"
        ? (json as any).error
        : "Request failed"
    throw new Error(msg)
  }

  return json as T
}

interface SelectedProduct {
  id: number
  productId: string
  name: string
  price: number
  quantity: number
  maxStock: number
}

export default function VentaProductosPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([])
  const [productToAdd, setProductToAdd] = useState("")

  const total = selectedProducts.reduce((acc, p) => acc + p.price * p.quantity, 0)

  const loadProducts = async () => {
    setLoadingProducts(true)
    try {
      const result = await fetchJson<{ data: Product[] }>("/api/productos", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      })
      setProducts(result.data)
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Error",
        description: e instanceof Error ? e.message : "No se pudieron cargar productos",
      })
    } finally {
      setLoadingProducts(false)
    }
  }

  useEffect(() => {
    void loadProducts()
  }, [])

  const handleAddProduct = () => {
    const product = products.find((p) => p.id === productToAdd)
    if (product) {
      const existing = selectedProducts.find((p) => p.productId === product.id)
      if (existing) {
        if (existing.quantity < existing.maxStock) {
          setSelectedProducts(
            selectedProducts.map((p) =>
              p.productId === product.id ? { ...p, quantity: p.quantity + 1 } : p
            )
          )
        }
      } else {
        const newProduct: SelectedProduct = {
          id: Date.now(),
          productId: product.id,
          name: product.nombre,
          price: product.precio_venta,
          quantity: 1,
          maxStock: product.stock,
        }
        setSelectedProducts([...selectedProducts, newProduct])
      }
      setProductToAdd("")
    }
  }

  const handleRemoveProduct = (id: number) => {
    setSelectedProducts(selectedProducts.filter((p) => p.id !== id))
  }

  const handleUpdateQuantity = (id: number, delta: number) => {
    setSelectedProducts(
      selectedProducts
        .map((p) => {
          if (p.id === id) {
            const newQuantity = Math.max(0, Math.min(p.maxStock, p.quantity + delta))
            return { ...p, quantity: newQuantity }
          }
          return p
        })
        .filter((p) => p.quantity > 0)
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (selectedProducts.length === 0) return

    try {
      await fetchJson<{ ok: true; venta_id: string }>("/api/ventas-productos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: selectedProducts.map((p) => ({ producto_id: p.productId, cantidad: p.quantity })),
          metodo_pago: "efectivo",
          barbero_id: null,
        }),
      })

      toast({ title: "Venta registrada", description: `Total: $${total.toLocaleString()}` })
      setSelectedProducts([])
      await loadProducts()
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Error",
        description: e instanceof Error ? e.message : "No se pudo registrar la venta",
      })
    }
  }

  const isValid = selectedProducts.length > 0

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="lg:pl-64">
        <div className="p-6 lg:p-10 pt-20 lg:pt-10 flex items-center justify-center min-h-screen">
          <div className="w-full max-w-xl">
            <div className="rounded-[2rem] bg-card/60 backdrop-blur-md border border-border p-8 shadow-2xl shadow-black/20">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 rounded-2xl bg-purple-500/10">
                  <ShoppingCart className="w-6 h-6 text-purple-500" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Venta de Productos</h1>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Products Section */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Package className="w-4 h-4 text-purple-500" />
                    Agregar Productos
                  </label>

                  {/* Add Product */}
                  <div className="flex gap-2">
                    <select
                      value={productToAdd}
                      onChange={(e) => setProductToAdd(e.target.value)}
                      className="flex-1 px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all appearance-none cursor-pointer"
                    >
                      <option value="">Selecciona un producto</option>
                      {loadingProducts ? (
                        <option value="" disabled>
                          Cargando...
                        </option>
                      ) : (
                        products.map((product) => (
                          <option key={product.id} value={product.id} className="bg-background">
                            {product.nombre} - ${product.precio_venta} (Stock: {product.stock})
                          </option>
                        ))
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddProduct}
                      disabled={!productToAdd}
                      className="px-4 py-3 rounded-xl bg-purple-500/20 text-purple-500 hover:bg-purple-500/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Selected Products List */}
                  {selectedProducts.length > 0 && (
                    <div className="space-y-2 rounded-xl bg-muted/30 border border-border p-4">
                      {selectedProducts.map((product) => (
                        <div key={product.id} className="flex items-center justify-between gap-3">
                          <span className="text-sm text-foreground flex-1">{product.name}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(product.id, -1)}
                              className="w-7 h-7 rounded-lg bg-muted hover:bg-muted/80 text-foreground flex items-center justify-center text-sm"
                            >
                              -
                            </button>
                            <span className="text-sm font-medium text-foreground w-6 text-center">
                              {product.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(product.id, 1)}
                              disabled={product.quantity >= product.maxStock}
                              className="w-7 h-7 rounded-lg bg-muted hover:bg-muted/80 text-foreground flex items-center justify-center text-sm disabled:opacity-50"
                            >
                              +
                            </button>
                            <span className="text-sm font-semibold text-purple-500 w-20 text-right">
                              ${(product.price * product.quantity).toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveProduct(product.id)}
                              className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedProducts.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Agrega productos para esta venta
                    </p>
                  )}
                </div>

                {/* Summary */}
                <div className="rounded-2xl bg-purple-500/5 border border-purple-500/20 p-6 space-y-4">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    Resumen de Venta
                  </h3>

                  <div className="space-y-3">
                    {selectedProducts.map((product) => (
                      <div key={product.id} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          {product.name} x{product.quantity}
                        </span>
                        <span className="text-foreground">
                          ${(product.price * product.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  {selectedProducts.length > 0 && <div className="h-px bg-border" />}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm">Total (100% Negocio)</span>
                    </div>
                    <span className="text-2xl font-bold text-purple-500">
                      ${total.toLocaleString()}
                    </span>
                  </div>

                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={!isValid}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold text-lg shadow-lg shadow-purple-500/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                >
                  Registrar Venta de Productos
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
