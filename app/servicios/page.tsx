"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Scissors, Clock, Plus, Pencil, Trash2, X, Check } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface Service {
  id: string
  nombre: string
  precio_sugerido: number
  duracion: string | null
  descripcion: string | null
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

export default function ServiciosPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)
  const [newService, setNewService] = useState({
    nombre: "",
    precio_sugerido: "",
    duracion: "",
    descripcion: "",
  })

  const loadServices = async () => {
    setLoading(true)
    try {
      const result = await fetchJson<{ data: Service[] }>("/api/servicios", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      })
      setServices(result.data)
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Error",
        description: e instanceof Error ? e.message : "No se pudo cargar servicios",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadServices()
  }, [])

  const handleAddService = async () => {
    if (newService.nombre && newService.precio_sugerido) {
      const precio = Number(newService.precio_sugerido)
      if (!Number.isFinite(precio)) {
        toast({ variant: "destructive", title: "Precio inválido" })
        return
      }

      try {
        const result = await fetchJson<{ data: Service }>("/api/servicios", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: newService.nombre,
            precio_sugerido: precio,
            duracion: newService.duracion || null,
            descripcion: newService.descripcion || null,
          }),
        })

        setServices((prev) => [...prev, result.data])
        setNewService({ nombre: "", precio_sugerido: "", duracion: "", descripcion: "" })
        setShowAddModal(false)
        toast({ title: "Servicio agregado", description: result.data.nombre })
      } catch (e) {
        toast({
          variant: "destructive",
          title: "Error",
          description: e instanceof Error ? e.message : "No se pudo agregar",
        })
      }
    }
  }

  const handleEditService = (service: Service) => {
    setEditingService(service)
  }

  const handleSaveEdit = async () => {
    if (!editingService) return

    if (!editingService.nombre.trim()) {
      toast({ variant: "destructive", title: "Falta nombre", description: "El nombre es obligatorio" })
      return
    }

    if (!Number.isFinite(editingService.precio_sugerido)) {
      toast({ variant: "destructive", title: "Precio inválido" })
      return
    }

    try {
      const duracionValue =
        typeof editingService.duracion === "string"
          ? editingService.duracion.trim() || null
          : editingService.duracion == null
            ? null
            : String(editingService.duracion)

      const descripcionValue =
        typeof editingService.descripcion === "string"
          ? editingService.descripcion.trim() || null
          : editingService.descripcion == null
            ? null
            : String(editingService.descripcion)

      const result = await fetchJson<{ data: Service }>("/api/servicios", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingService.id,
          nombre: editingService.nombre.trim(),
          precio_sugerido: editingService.precio_sugerido,
          duracion: duracionValue,
          descripcion: descripcionValue,
        }),
      })

      setServices((prev) => prev.map((s) => (s.id === result.data.id ? result.data : s)))
      setEditingService(null)
      toast({ title: "Servicio actualizado", description: result.data.nombre })
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Error",
        description: e instanceof Error ? e.message : "No se pudo guardar",
      })
    }
  }

  const handleDeleteService = async (id: string) => {
    try {
      await fetchJson<{ ok: true }>("/api/servicios", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })

      setServices((prev) => prev.filter((s) => s.id !== id))
      toast({ title: "Servicio eliminado" })
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Error",
        description: e instanceof Error ? e.message : "No se pudo eliminar",
      })
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="lg:pl-64">
        <div className="p-6 lg:p-10 pt-20 lg:pt-10">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Servicios</h1>
              <p className="text-muted-foreground mt-1">Administra los servicios disponibles</p>
            </div>
            <Button
              onClick={() => setShowAddModal(true)}
              className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar Servicio
            </Button>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loading ? (
              <div className="text-muted-foreground">Cargando...</div>
            ) : (
              services.map((service) => (
                <div
                  key={service.id}
                  className="relative overflow-hidden rounded-[2rem] bg-card/60 backdrop-blur-md border border-border p-6 shadow-2xl shadow-black/20 group hover:border-primary/30 transition-all duration-300"
                >
                  {/* Action buttons */}
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEditService(service)}
                      className="p-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 transition-colors"
                    >
                      <Pencil className="w-4 h-4 text-blue-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteService(service.id)}
                      className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>

                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Scissors className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">{service.duracion ?? "—"}</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold text-foreground mb-2">{service.nombre}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{service.descripcion ?? ""}</p>

                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-primary">${service.precio_sugerido}</span>
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">Por servicio</span>
                  </div>

                  {/* Decorative gradient */}
                  <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-gradient-to-br from-orange-500/5 to-pink-500/5 rounded-full blur-2xl group-hover:from-orange-500/10 group-hover:to-pink-500/10 transition-all" />
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Add Service Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-[2rem] border border-border p-8 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground">Agregar Servicio</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Nombre del Servicio</Label>
                <Input
                  value={newService.nombre}
                  onChange={(e) => setNewService({ ...newService, nombre: e.target.value })}
                  className="mt-1 bg-muted/50 border-border rounded-xl"
                  placeholder="Ej: Corte Clasico"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Precio ($)</Label>
                  <Input
                    type="number"
                    value={newService.precio_sugerido}
                    onChange={(e) => setNewService({ ...newService, precio_sugerido: e.target.value })}
                    className="mt-1 bg-muted/50 border-border rounded-xl"
                    placeholder="250"
                  />
                </div>
                <div>
                  <Label className="text-muted-foreground">Duracion</Label>
                  <Input
                    value={newService.duracion}
                    onChange={(e) => setNewService({ ...newService, duracion: e.target.value })}
                    className="mt-1 bg-muted/50 border-border rounded-xl"
                    placeholder="30 min"
                  />
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Descripcion</Label>
                <Input
                  value={newService.descripcion}
                  onChange={(e) => setNewService({ ...newService, descripcion: e.target.value })}
                  className="mt-1 bg-muted/50 border-border rounded-xl"
                  placeholder="Descripcion del servicio"
                />
              </div>

              <Button
                onClick={handleAddService}
                className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white rounded-xl mt-4"
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Servicio
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Service Modal */}
      {editingService && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-[2rem] border border-border p-8 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-foreground">Editar Servicio</h2>
              <button
                onClick={() => setEditingService(null)}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Nombre del Servicio</Label>
                <Input
                  value={editingService.nombre}
                  onChange={(e) => setEditingService({ ...editingService, nombre: e.target.value })}
                  className="mt-1 bg-muted/50 border-border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Precio ($)</Label>
                  <Input
                    type="number"
                    value={editingService.precio_sugerido}
                    onChange={(e) => {
                      const next = e.target.value
                      const n = next === "" ? NaN : Number(next)
                      setEditingService({ ...editingService, precio_sugerido: n })
                    }}
                    className="mt-1 bg-muted/50 border-border rounded-xl"
                  />
                </div>
                <div>
                  <Label className="text-muted-foreground">Duracion</Label>
                  <Input
                    value={editingService.duracion ?? ""}
                    onChange={(e) => setEditingService({ ...editingService, duracion: e.target.value })}
                    className="mt-1 bg-muted/50 border-border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Descripcion</Label>
                <Input
                  value={editingService.descripcion ?? ""}
                  onChange={(e) => setEditingService({ ...editingService, descripcion: e.target.value })}
                  className="mt-1 bg-muted/50 border-border rounded-xl"
                />
              </div>

              <Button
                onClick={handleSaveEdit}
                className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white rounded-xl mt-4"
              >
                <Check className="w-4 h-4 mr-2" />
                Guardar Cambios
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
