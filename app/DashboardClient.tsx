'use client'

import * as React from 'react'
import { DollarSign, Percent, Scissors, Package, Store } from 'lucide-react'

import { StatCard } from '@/components/stat-card'
import { ActivityTable } from '@/components/activity-table'
import { toast } from '@/hooks/use-toast'

type Totals = {
  totalIncome: number
  totalServicesIncome: number
  totalProductsIncome: number
  commission: number
  businessEarnings: number
  servicesCount: number
  productsSold: number
}

type ServiceSale = {
  id: string
  service: string
  barber: string
  amount: number
  date: string | null
}

type ProductSale = {
  id: string
  product: string
  amount: number
  date: string | null
}

type DashboardData = {
  totals: Totals
  recentServiceSales: ServiceSale[]
  recentProductSales: ProductSale[]
}

function toIsoStartOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x.toISOString()
}

function toIsoStartOfNextDay(d: Date) {
  const x = new Date(d)
  x.setHours(24, 0, 0, 0)
  return x.toISOString()
}

function formatDateInput(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function timeAgo(iso: string | null) {
  if (!iso) return '—'
  const ms = Date.now() - new Date(iso).getTime()
  const min = Math.floor(ms / 60000)
  if (min < 1) return 'Hace 1 min'
  if (min < 60) return `Hace ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `Hace ${h} hora${h === 1 ? '' : 's'}`
  const d = Math.floor(h / 24)
  return `Hace ${d} día${d === 1 ? '' : 's'}`
}

async function fetchJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init)
  const json = await res.json().catch(() => ({}))

  if (!res.ok) {
    const msg =
      json && typeof json === 'object' && 'error' in json && typeof (json as any).error === 'string'
        ? (json as any).error
        : 'Request failed'
    throw new Error(msg)
  }

  return json as T
}

export function DashboardClient() {
  const [preset, setPreset] = React.useState<'day' | 'range' | 'month' | 'year'>('day')
  const [day, setDay] = React.useState(() => formatDateInput(new Date()))
  const [from, setFrom] = React.useState(() => formatDateInput(new Date()))
  const [to, setTo] = React.useState(() => formatDateInput(new Date()))

  const [loading, setLoading] = React.useState(true)
  const [data, setData] = React.useState<DashboardData | null>(null)

  const { fromIso, toIso } = React.useMemo(() => {
    if (preset === 'day') {
      const d = new Date(`${day}T00:00:00`)
      return { fromIso: toIsoStartOfDay(d), toIso: toIsoStartOfNextDay(d) }
    }

    if (preset === 'range') {
      const a = new Date(`${from}T00:00:00`)
      const b = new Date(`${to}T00:00:00`)
      const start = a <= b ? a : b
      const end = a <= b ? b : a
      return { fromIso: toIsoStartOfDay(start), toIso: toIsoStartOfNextDay(end) }
    }

    if (preset === 'month') {
      const d = new Date(`${day}T00:00:00`)
      const start = new Date(d.getFullYear(), d.getMonth(), 1)
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 1)
      return { fromIso: start.toISOString(), toIso: end.toISOString() }
    }

    const d = new Date(`${day}T00:00:00`)
    const start = new Date(d.getFullYear(), 0, 1)
    const end = new Date(d.getFullYear() + 1, 0, 1)
    return { fromIso: start.toISOString(), toIso: end.toISOString() }
  }, [preset, day, from, to])

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const result = await fetchJson<{ data: DashboardData }>(`/api/dashboard?from=${encodeURIComponent(fromIso)}&to=${encodeURIComponent(toIso)}`)
      setData(result.data)
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: e instanceof Error ? e.message : 'No se pudo cargar' })
    } finally {
      setLoading(false)
    }
  }, [fromIso, toIso])

  React.useEffect(() => {
    void load()
  }, [load])

  const totals = data?.totals

  return (
    <div>
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Resumen según parámetros</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-muted-foreground">Filtro</label>
              <select
                value={preset}
                onChange={(e) => setPreset(e.target.value as any)}
                className="px-3 py-2 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all appearance-none cursor-pointer"
              >
                <option value="day">Día</option>
                <option value="range">Rango</option>
                <option value="month">Mes</option>
                <option value="year">Año</option>
              </select>
            </div>

            {preset === 'range' ? (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                />
                <span className="text-muted-foreground text-sm">a</span>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-muted/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => void load()}
              className="px-4 py-2 rounded-xl bg-primary/20 text-primary hover:bg-primary/30 transition-colors disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Actualizando…' : 'Actualizar'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6 mb-8">
        <StatCard
          title="Ingresos Totales"
          value={totals ? `$${totals.totalIncome.toLocaleString()}` : loading ? '—' : '$0'}
          icon={DollarSign}
          trend={undefined}
          trendUp={true}
        />
        <StatCard
          title="Venta Servicios"
          value={totals ? `$${totals.totalServicesIncome.toLocaleString()}` : loading ? '—' : '$0'}
          icon={Scissors}
          trend={totals ? `${totals.servicesCount} servicios` : undefined}
          trendUp={true}
        />
        <StatCard
          title="Venta Mercancia"
          value={totals ? `$${totals.totalProductsIncome.toLocaleString()}` : loading ? '—' : '$0'}
          icon={Package}
          trend={totals ? `${totals.productsSold} productos` : undefined}
          trendUp={true}
          accent="purple"
        />
        <StatCard
          title="Comision Barberos"
          value={totals ? `$${totals.commission.toLocaleString()}` : loading ? '—' : '$0'}
          icon={Percent}
          trend="50% de servicios"
          trendUp={false}
        />
        <StatCard
          title="Ganancia Negocio"
          value={totals ? `$${totals.businessEarnings.toLocaleString()}` : loading ? '—' : '$0'}
          icon={Store}
          trend="Servicios + Productos"
          trendUp={true}
          accent="emerald"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ActivityTable
          title="Ventas de Servicios"
          subtitle="Actividad de barberos"
          sales={(data?.recentServiceSales ?? []).map((s) => ({
            id: Number(String(s.id).slice(-6)) || 0,
            service: s.service,
            barber: s.barber,
            amount: s.amount,
            time: timeAgo(s.date),
            type: 'servicio',
          }))}
          showBarber={true}
        />

        <div className="rounded-[2rem] bg-card/60 backdrop-blur-md border border-border overflow-hidden shadow-2xl shadow-black/20">
          <div className="p-6 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">Ventas de Mercancia</h2>
            <p className="text-sm text-muted-foreground">Recientes</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">Producto</th>
                  <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">Hora</th>
                  <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(data?.recentProductSales ?? []).map((sale) => (
                  <tr key={sale.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                          <Package className="w-4 h-4 text-purple-500" />
                        </div>
                        <span className="text-sm font-medium text-foreground">{sale.product}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{timeAgo(sale.date)}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-purple-500 text-right">
                      ${sale.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
