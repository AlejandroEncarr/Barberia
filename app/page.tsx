import { Sidebar } from "@/components/sidebar"
import { StatCard } from "@/components/stat-card"
import { ActivityTable } from "@/components/activity-table"
import { DollarSign, Percent, Scissors, Package, Store } from "lucide-react"

const recentServiceSales = [
  { id: 1, service: "Corte Clásico", barber: "Carlos López", amount: 250, time: "Hace 5 min", type: "servicio" as const },
  { id: 2, service: "Barba Completa", barber: "Miguel Torres", amount: 180, time: "Hace 15 min", type: "servicio" as const },
  { id: 3, service: "Corte + Barba", barber: "Carlos López", amount: 400, time: "Hace 30 min", type: "servicio" as const },
  { id: 4, service: "Corte Fade", barber: "Andrés García", amount: 300, time: "Hace 45 min", type: "servicio" as const },
  { id: 5, service: "Tratamiento Capilar", barber: "Miguel Torres", amount: 350, time: "Hace 1 hora", type: "servicio" as const },
]

const recentProductSales = [
  { id: 1, product: "Cera para Cabello x2", amount: 360, time: "Hace 10 min" },
  { id: 2, product: "Aceite para Barba", amount: 220, time: "Hace 25 min" },
  { id: 3, product: "Shampoo Profesional x3", amount: 450, time: "Hace 40 min" },
  { id: 4, product: "Gel Fijador x2", amount: 240, time: "Hace 55 min" },
  { id: 5, product: "Aftershave Premium", amount: 200, time: "Hace 1.5 horas" },
]

export default function DashboardPage() {
  const totalServicesIncome = 8750
  const totalProductsIncome = 3420
  const totalIncome = totalServicesIncome + totalProductsIncome
  const commission = totalServicesIncome * 0.5
  const businessFromServices = totalServicesIncome - commission
  const totalBusinessEarnings = businessFromServices + totalProductsIncome
  const servicesCount = 48
  const productsSold = 23

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      {/* Main content */}
      <main className="lg:pl-64">
        <div className="p-6 lg:p-10 pt-20 lg:pt-10">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Bienvenido de vuelta, aqui esta el resumen del dia</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6 mb-8">
            <StatCard
              title="Ingresos Totales"
              value={`$${totalIncome.toLocaleString()}`}
              icon={DollarSign}
              trend="12% vs ayer"
              trendUp={true}
            />
            <StatCard
              title="Venta Servicios"
              value={`$${totalServicesIncome.toLocaleString()}`}
              icon={Scissors}
              trend={`${servicesCount} servicios`}
              trendUp={true}
            />
            <StatCard
              title="Venta Mercancia"
              value={`$${totalProductsIncome.toLocaleString()}`}
              icon={Package}
              trend={`${productsSold} productos`}
              trendUp={true}
              accent="purple"
            />
            <StatCard
              title="Comision Barberos"
              value={`$${commission.toLocaleString()}`}
              icon={Percent}
              trend="50% de servicios"
              trendUp={false}
            />
            <StatCard
              title="Ganancia Negocio"
              value={`$${totalBusinessEarnings.toLocaleString()}`}
              icon={Store}
              trend="Servicios + Productos"
              trendUp={true}
              accent="emerald"
            />
          </div>

          {/* Two Column Tables */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Services Activity */}
            <ActivityTable 
              title="Ventas de Servicios"
              subtitle="Actividad de barberos"
              sales={recentServiceSales} 
              showBarber={true}
            />

            {/* Products Activity */}
            <div className="rounded-[2rem] bg-card/60 backdrop-blur-md border border-border overflow-hidden shadow-2xl shadow-black/20">
              <div className="p-6 border-b border-border">
                <h2 className="text-lg font-semibold text-foreground">Ventas de Mercancia</h2>
                <p className="text-sm text-muted-foreground">100% ganancia del negocio</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">
                        Producto
                      </th>
                      <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">
                        Hora
                      </th>
                      <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">
                        Monto
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {recentProductSales.map((sale) => (
                      <tr key={sale.id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                              <Package className="w-4 h-4 text-purple-500" />
                            </div>
                            <span className="text-sm font-medium text-foreground">{sale.product}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">{sale.time}</td>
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
      </main>
    </div>
  )
}
