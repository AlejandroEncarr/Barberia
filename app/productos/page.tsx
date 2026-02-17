"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Package, Plus, Trash2, AlertCircle, Pencil } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface Product {
  id: string
  nombre: string
  precio_venta: number
  costo_unitario: number | null
  stock: number
  fecha_actualizacion?: string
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

export default function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showStockModal, setShowStockModal] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [stockAmount, setStockAmount] = useState("")

  // Form state for new product
  const [newProduct, setNewProduct] = useState({
    nombre: "",
    precio_venta: "",
    costo_unitario: "",
    stock: "",
  })

  const loadProducts = async () => {
    setLoading(true)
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
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadProducts()
  }, [])

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault()

    if (!newProduct.nombre.trim()) {
      toast({ variant: "destructive", title: "Falta nombre" })
      return
    }

    const precio = Number(newProduct.precio_venta)
    const costo = Number(newProduct.costo_unitario)
    const stock = Number(newProduct.stock)

    if (!Number.isFinite(precio)) {
      toast({ variant: "destructive", title: "Precio inválido" })
      return
    }

    if (!Number.isFinite(costo) || costo < 0) {
      toast({ variant: "destructive", title: "Costo inválido" })
      return
    }

    if (!Number.isFinite(stock) || stock < 0) {
      toast({ variant: "destructive", title: "Stock inválido" })
      return
    }

    void (async () => {
      try {
        const result = await fetchJson<{ data: Product }>("/api/productos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: newProduct.nombre.trim(),
            precio_venta: precio,
            costo_unitario: costo,
            stock: Math.trunc(stock),
          }),
        })

        setProducts((prev) => [result.data, ...prev])
        setNewProduct({ nombre: "", precio_venta: "", costo_unitario: "", stock: "" })
        setShowAddModal(false)
        toast({ title: "Producto agregado", description: result.data.nombre })
      } catch (err) {
        toast({
          variant: "destructive",
          title: "Error",
          description: err instanceof Error ? err.message : "No se pudo agregar",
        })
      }
    })()
  }

  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedProduct) {
      const delta = Number(stockAmount)
      if (!Number.isFinite(delta) || delta <= 0) {
        toast({ variant: "destructive", title: "Cantidad inválida" })
        return
      }

      void (async () => {
        try {
          const result = await fetchJson<{ data: Product }>("/api/productos", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: selectedProduct.id, delta: Math.trunc(delta) }),
          })

          setProducts((prev) => prev.map((p) => (p.id === result.data.id ? result.data : p)))
          setSelectedProduct(null)
          setStockAmount("")
          setShowStockModal(false)
          toast({ title: "Stock actualizado" })
        } catch (err) {
          toast({
            variant: "destructive",
            title: "Error",
            description: err instanceof Error ? err.message : "No se pudo actualizar stock",
          })
        }
      })()
    }
  }

  const handleDeleteProduct = (productId: string) => {
    if (confirm("¿Estás seguro de eliminar este producto?")) {
      void (async () => {
        try {
          await fetchJson<{ ok: true }>("/api/productos", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: productId }),
          })
          setProducts((prev) => prev.filter((p) => p.id !== productId))
          toast({ title: "Producto eliminado" })
        } catch (err) {
          toast({
            variant: "destructive",
            title: "Error",
            description: err instanceof Error ? err.message : "No se pudo eliminar",
          })
        }
      })()
    }
  }

  const openStockModal = (product: Product) => {
    setSelectedProduct(product)
    setStockAmount("")
    setShowStockModal(true)
  }

  const openEditModal = (product: Product) => {
    setEditingProduct({ ...product, costo_unitario: product.costo_unitario ?? 0 })
  }

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProduct) return

    if (!editingProduct.nombre.trim()) {
      toast({ variant: "destructive", title: "Falta nombre" })
      return
    }

    if (!Number.isFinite(editingProduct.precio_venta)) {
      toast({ variant: "destructive", title: "Precio inválido" })
      return
    }

    const costoEdit = editingProduct.costo_unitario ?? Number.NaN
    if (!Number.isFinite(costoEdit) || costoEdit < 0) {
      toast({ variant: "destructive", title: "Costo inválido" })
      return
    }

    if (!Number.isFinite(editingProduct.stock) || editingProduct.stock < 0) {
      toast({ variant: "destructive", title: "Stock inválido" })
      return
    }

    void (async () => {
      try {
        const result = await fetchJson<{ data: Product }>("/api/productos", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingProduct.id,
            nombre: editingProduct.nombre.trim(),
            precio_venta: editingProduct.precio_venta,
            costo_unitario: costoEdit,
            stock: Math.trunc(editingProduct.stock),
          }),
        })

        setProducts((prev) => prev.map((p) => (p.id === result.data.id ? result.data : p)))
        setEditingProduct(null)
        toast({ title: "Producto actualizado", description: result.data.nombre })
      } catch (err) {
        toast({
          variant: "destructive",
          title: "Error",
          description: err instanceof Error ? err.message : "No se pudo guardar",
        })
      }
    })()
  }

  const lowStockProducts = products.filter((p) => p.stock < 10)

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="lg:pl-64">
        <div className="p-6 lg:p-10 pt-20 lg:pt-10">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Productos</h1>
              <p className="text-muted-foreground mt-1">Gestiona el inventario de productos</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-primary-foreground font-semibold shadow-lg shadow-orange-500/25 transition-all"
            >
              <Plus className="w-5 h-5" />
              Agregar Producto
            </button>
          </div>

          {/* Low Stock Alert */}
          {lowStockProducts.length > 0 && (
            <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-500">Stock bajo</p>
                <p className="text-sm text-red-400/80">
                  {lowStockProducts.map((p) => p.nombre).join(", ")} tienen menos de 10 unidades
                </p>
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {loading ? (
              <div className="text-muted-foreground">Cargando...</div>
            ) : (
              products.map((product) => (
              <div
                key={product.id}
                className="relative rounded-[2rem] bg-card/60 backdrop-blur-md border border-border p-6 shadow-2xl shadow-black/20"
              >
                <div className="absolute top-4 left-4">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                    Ganancia: ${(product.precio_venta - (product.costo_unitario ?? 0)).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-2xl bg-primary/10">
                    <Package className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(product)}
                      className="p-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 transition-colors"
                      aria-label="Editar producto"
                    >
                      <Pencil className="w-4 h-4 text-blue-400" />
                    </button>
                    <span className="text-xs font-medium px-3 py-1 rounded-full bg-muted/50 text-muted-foreground">Producto</span>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-foreground mb-1">{product.nombre}</h3>
                <p className="text-2xl font-bold text-primary mb-4">${product.precio_venta.toLocaleString()}</p>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">Stock disponible</span>
                  <span className={`text-lg font-semibold ${product.stock < 10 ? "text-red-500" : "text-emerald-500"}`}>
                    {product.stock} unidades
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openStockModal(product)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500/30 transition-colors font-medium text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Agregar Stock
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-3 rounded-xl bg-red-500/20 text-red-500 hover:bg-red-500/30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-[2rem] bg-card/95 backdrop-blur-md border border-border p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-foreground mb-6">Agregar Nuevo Producto</h2>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Nombre del producto</label>
                <input
                  type="text"
                  value={newProduct.nombre}
                  onChange={(e) => setNewProduct({ ...newProduct, nombre: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  placeholder="Ej: Cera para cabello"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Precio</label>
                  <input
                    type="number"
                    value={newProduct.precio_venta}
                    onChange={(e) => setNewProduct({ ...newProduct, precio_venta: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    placeholder="$0"
                    required
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Costo unitario</label>
                  <input
                    type="number"
                    value={newProduct.costo_unitario}
                    onChange={(e) => setNewProduct({ ...newProduct, costo_unitario: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    placeholder="$0"
                    required
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Stock inicial</label>
                  <input
                    type="number"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    placeholder="0"
                    required
                    min="0"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl bg-muted/50 text-muted-foreground hover:bg-muted/80 transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-primary-foreground font-semibold shadow-lg shadow-orange-500/25 transition-all"
                >
                  Agregar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Stock Modal */}
      {showStockModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-[2rem] bg-card/95 backdrop-blur-md border border-border p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-foreground mb-2">Agregar Stock</h2>
            <p className="text-sm text-muted-foreground mb-6">{selectedProduct.nombre}</p>
            <form onSubmit={handleAddStock} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Cantidad a agregar</label>
                <input
                  type="number"
                  value={stockAmount}
                  onChange={(e) => setStockAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  placeholder="0"
                  required
                  min="1"
                />
              </div>
              <div className="rounded-xl bg-muted/30 border border-border p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Stock actual</span>
                  <span className="text-foreground">{selectedProduct.stock} unidades</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-muted-foreground">Nuevo stock</span>
                  <span className="text-emerald-500 font-semibold">
                    {selectedProduct.stock + (Number(stockAmount) || 0)} unidades
                  </span>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowStockModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl bg-muted/50 text-muted-foreground hover:bg-muted/80 transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-primary-foreground font-semibold shadow-lg shadow-emerald-500/25 transition-all"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-[2rem] bg-card/95 backdrop-blur-md border border-border p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-foreground mb-6">Editar Producto</h2>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Nombre del producto</label>
                <input
                  type="text"
                  value={editingProduct.nombre}
                  onChange={(e) => setEditingProduct({ ...editingProduct, nombre: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Precio</label>
                  <input
                    type="number"
                    value={Number.isFinite(editingProduct.precio_venta) ? editingProduct.precio_venta : ""}
                    onChange={(e) => {
                      const next = e.target.value
                      const n = next === "" ? Number.NaN : Number(next)
                      setEditingProduct({ ...editingProduct, precio_venta: n })
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    required
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Costo unitario</label>
                  <input
                    type="number"
                    value={
                      Number.isFinite(editingProduct.costo_unitario ?? Number.NaN)
                        ? (editingProduct.costo_unitario as number)
                        : ""
                    }
                    onChange={(e) => {
                      const next = e.target.value
                      const n = next === "" ? Number.NaN : Number(next)
                      setEditingProduct({ ...editingProduct, costo_unitario: n })
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    required
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Stock</label>
                  <input
                    type="number"
                    value={Number.isFinite(editingProduct.stock) ? editingProduct.stock : ""}
                    onChange={(e) => {
                      const next = e.target.value
                      const n = next === "" ? Number.NaN : Number(next)
                      setEditingProduct({ ...editingProduct, stock: n })
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    required
                    min="0"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 px-4 py-3 rounded-xl bg-muted/50 text-muted-foreground hover:bg-muted/80 transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-primary-foreground font-semibold shadow-lg shadow-orange-500/25 transition-all"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
