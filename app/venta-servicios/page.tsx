"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Scissors, DollarSign, Percent, Plus, Trash2, Edit3 } from "lucide-react"
import { toast } from "@/hooks/use-toast"

type Barber = {
  id: string
  nombre: string
  activo: boolean
}

type Servicio = {
  id: string
  nombre: string
  precio_sugerido: number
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

interface SelectedService {
  id: number
  servicioId: string
  name: string
  price: number
  customPrice: number
  isEditing: boolean
}

export default function VentaServiciosPage() {
  const [barberos, setBarberos] = useState<Barber[]>([])
  const [servicios, setServicios] = useState<Servicio[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBarber, setSelectedBarber] = useState("")
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([])
  const [serviceToAdd, setServiceToAdd] = useState("")

  const total = selectedServices.reduce((acc, s) => acc + s.customPrice, 0)
  const commission = total * 0.5
  const businessEarnings = total - commission

  const loadData = async () => {
    setLoading(true)
    try {
      const [barberosRes, serviciosRes] = await Promise.all([
        fetchJson<{ data: Barber[] }>("/api/barberos", { method: "GET" }),
        fetchJson<{ data: Servicio[] }>("/api/servicios", { method: "GET" }),
      ])

      setBarberos(barberosRes.data.filter((b) => b.activo))
      setServicios(serviciosRes.data)
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Error",
        description: e instanceof Error ? e.message : "No se pudieron cargar datos",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const handleAddService = () => {
    const service = servicios.find((s) => s.id === serviceToAdd)
    if (service) {
      const newService: SelectedService = {
        id: Date.now(),
        servicioId: service.id,
        name: service.nombre,
        price: service.precio_sugerido,
        customPrice: service.precio_sugerido,
        isEditing: false,
      }
      setSelectedServices([...selectedServices, newService])
      setServiceToAdd("")
    }
  }

  const handleRemoveService = (id: number) => {
    setSelectedServices(selectedServices.filter((s) => s.id !== id))
  }

  const handleToggleEdit = (id: number) => {
    setSelectedServices(
      selectedServices.map((s) => (s.id === id ? { ...s, isEditing: !s.isEditing } : s))
    )
  }

  const handlePriceChange = (id: number, newPrice: string) => {
    const price = Number.parseFloat(newPrice) || 0
    setSelectedServices(
      selectedServices.map((s) => (s.id === id ? { ...s, customPrice: price } : s))
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedBarber || selectedServices.length === 0) return

    try {
      await fetchJson<{ ok: true; venta_id: string }>("/api/ventas-servicios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barbero_id: selectedBarber,
          metodo_pago: "efectivo",
          items: selectedServices.map((s) => ({
            servicio_id: s.servicioId,
            precio_cobrado: s.customPrice,
            cantidad: 1,
          })),
        }),
      })

      toast({ title: "Venta registrada", description: `Total: $${total.toLocaleString()}` })
      setSelectedBarber("")
      setSelectedServices([])
      setServiceToAdd("")
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Error",
        description: e instanceof Error ? e.message : "No se pudo registrar la venta",
      })
    }
  }

  const isValid = selectedBarber && selectedServices.length > 0

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="lg:pl-64">
        <div className="p-6 lg:p-10 pt-20 lg:pt-10 flex items-center justify-center min-h-screen">
          <div className="w-full max-w-xl">
            <div className="rounded-[2rem] bg-card/60 backdrop-blur-md border border-border p-8 shadow-2xl shadow-black/20">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 rounded-2xl bg-primary/10">
                  <Scissors className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Venta de Servicios</h1>
                  <p className="text-sm text-muted-foreground">Registra los servicios del barbero</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Barber Select */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Barbero</label>
                  <select
                    value={selectedBarber}
                    onChange={(e) => setSelectedBarber(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all appearance-none cursor-pointer"
                    required
                  >
                    <option value="" disabled>
                      Selecciona un barbero
                    </option>
                    {loading ? (
                      <option value="" disabled>
                        Cargando...
                      </option>
                    ) : (
                      barberos.map((barbero) => (
                        <option key={barbero.id} value={barbero.id} className="bg-background">
                          {barbero.nombre}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Services Section */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Scissors className="w-4 h-4 text-primary" />
                    Agregar Servicios
                  </label>

                  {/* Add Service */}
                  <div className="flex gap-2">
                    <select
                      value={serviceToAdd}
                      onChange={(e) => setServiceToAdd(e.target.value)}
                      className="flex-1 px-4 py-3 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all appearance-none cursor-pointer"
                    >
                      <option value="">Selecciona un servicio</option>
                      {loading ? (
                        <option value="" disabled>
                          Cargando...
                        </option>
                      ) : (
                        servicios.map((service) => (
                          <option key={service.id} value={service.id} className="bg-background">
                            {service.nombre} - ${service.precio_sugerido}
                          </option>
                        ))
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddService}
                      disabled={!serviceToAdd}
                      className="px-4 py-3 rounded-xl bg-primary/20 text-primary hover:bg-primary/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Selected Services List */}
                  {selectedServices.length > 0 && (
                    <div className="space-y-2 rounded-xl bg-muted/30 border border-border p-4">
                      {selectedServices.map((service) => (
                        <div key={service.id} className="flex items-center justify-between gap-3">
                          <span className="text-sm text-foreground flex-1">{service.name}</span>
                          <div className="flex items-center gap-2">
                            {service.isEditing ? (
                              <div className="flex items-center gap-1">
                                <span className="text-muted-foreground">$</span>
                                <input
                                  type="number"
                                  value={service.customPrice}
                                  onChange={(e) => handlePriceChange(service.id, e.target.value)}
                                  className="w-20 px-2 py-1 rounded-lg bg-muted border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                  min="0"
                                />
                              </div>
                            ) : (
                              <span className="text-sm font-semibold text-primary w-20 text-right">
                                ${service.customPrice.toLocaleString()}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleToggleEdit(service.id)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                service.isEditing
                                  ? "bg-emerald-500/20 text-emerald-500"
                                  : "hover:bg-blue-500/20 text-blue-500"
                              }`}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveService(service.id)}
                              className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedServices.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Agrega servicios para esta venta
                    </p>
                  )}
                </div>

                {/* Summary */}
                <div className="rounded-2xl bg-muted/30 border border-border p-6 space-y-4">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    Resumen de Venta
                  </h3>

                  <div className="space-y-3">
                    {selectedServices.map((service) => (
                      <div key={service.id} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{service.name}</span>
                        <span className="text-foreground">${service.customPrice.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {selectedServices.length > 0 && <div className="h-px bg-border" />}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm">Total</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">${total.toLocaleString()}</span>
                  </div>

                  <div className="h-px bg-border" />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Percent className="w-4 h-4" />
                      <span className="text-sm">Comisión Barbero (50%)</span>
                    </div>
                    <span className="text-lg font-semibold text-emerald-500">
                      ${commission.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm">Ganancia Negocio</span>
                    </div>
                    <span className="text-lg font-semibold text-blue-500">
                      ${businessEarnings.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={!isValid}
                  className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-primary-foreground font-semibold text-lg shadow-lg shadow-orange-500/25 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                >
                  Registrar Venta de Servicios
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
