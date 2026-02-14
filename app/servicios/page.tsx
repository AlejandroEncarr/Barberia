"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Scissors, Clock, Plus, Pencil, Trash2, X, Check } from "lucide-react"

interface Service {
  id: number
  name: string
  price: number
  duration: string
  description: string
}

const initialServices: Service[] = [
  {
    id: 1,
    name: "Corte Clasico",
    price: 250,
    duration: "30 min",
    description: "Corte tradicional con tijera y maquina",
  },
  { id: 2, name: "Corte Fade", price: 300, duration: "45 min", description: "Degradado profesional con precision" },
  { id: 3, name: "Barba Completa", price: 180, duration: "25 min", description: "Perfilado y afeitado de barba" },
  { id: 4, name: "Corte + Barba", price: 400, duration: "60 min", description: "Servicio completo de corte y barba" },
  {
    id: 5,
    name: "Tratamiento Capilar",
    price: 350,
    duration: "40 min",
    description: "Hidratacion y cuidado del cabello",
  },
]

export default function ServiciosPage() {
  const [services, setServices] = useState<Service[]>(initialServices)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)
  const [newService, setNewService] = useState({
    name: "",
    price: "",
    duration: "",
    description: "",
  })

  const handleAddService = () => {
    if (newService.name && newService.price && newService.duration) {
      const service: Service = {
        id: Date.now(),
        name: newService.name,
        price: Number(newService.price),
        duration: newService.duration,
        description: newService.description,
      }
      setServices([...services, service])
      setNewService({ name: "", price: "", duration: "", description: "" })
      setShowAddModal(false)
    }
  }

  const handleEditService = (service: Service) => {
    setEditingService(service)
  }

  const handleSaveEdit = () => {
    if (editingService) {
      setServices(services.map((s) => (s.id === editingService.id ? editingService : s)))
      setEditingService(null)
    }
  }

  const handleDeleteService = (id: number) => {
    setServices(services.filter((s) => s.id !== id))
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
            {services.map((service) => (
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
                    <span className="text-sm">{service.duration}</span>
                  </div>
                </div>

                <h3 className="text-xl font-semibold text-foreground mb-2">{service.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{service.description}</p>

                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-primary">${service.price}</span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">Por servicio</span>
                </div>

                {/* Decorative gradient */}
                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-gradient-to-br from-orange-500/5 to-pink-500/5 rounded-full blur-2xl group-hover:from-orange-500/10 group-hover:to-pink-500/10 transition-all" />
              </div>
            ))}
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
                  value={newService.name}
                  onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  className="mt-1 bg-muted/50 border-border rounded-xl"
                  placeholder="Ej: Corte Clasico"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Precio ($)</Label>
                  <Input
                    type="number"
                    value={newService.price}
                    onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                    className="mt-1 bg-muted/50 border-border rounded-xl"
                    placeholder="250"
                  />
                </div>
                <div>
                  <Label className="text-muted-foreground">Duracion</Label>
                  <Input
                    value={newService.duration}
                    onChange={(e) => setNewService({ ...newService, duration: e.target.value })}
                    className="mt-1 bg-muted/50 border-border rounded-xl"
                    placeholder="30 min"
                  />
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Descripcion</Label>
                <Input
                  value={newService.description}
                  onChange={(e) => setNewService({ ...newService, description: e.target.value })}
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
                  value={editingService.name}
                  onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                  className="mt-1 bg-muted/50 border-border rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Precio ($)</Label>
                  <Input
                    type="number"
                    value={editingService.price}
                    onChange={(e) => setEditingService({ ...editingService, price: Number(e.target.value) })}
                    className="mt-1 bg-muted/50 border-border rounded-xl"
                  />
                </div>
                <div>
                  <Label className="text-muted-foreground">Duracion</Label>
                  <Input
                    value={editingService.duration}
                    onChange={(e) => setEditingService({ ...editingService, duration: e.target.value })}
                    className="mt-1 bg-muted/50 border-border rounded-xl"
                  />
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Descripcion</Label>
                <Input
                  value={editingService.description}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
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
