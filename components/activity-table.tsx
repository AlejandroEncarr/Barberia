import { Scissors } from "lucide-react"

interface Sale {
  id: number
  service: string
  barber: string
  amount: number
  time: string
  type?: "servicio" | "producto"
}

interface ActivityTableProps {
  sales: Sale[]
  title?: string
  subtitle?: string
  showBarber?: boolean
}

export function ActivityTable({ sales, title = "Actividad Reciente", subtitle = "Ultimas ventas", showBarber = true }: ActivityTableProps) {
  return (
    <div className="rounded-[2rem] bg-card/60 backdrop-blur-md border border-border overflow-hidden shadow-2xl shadow-black/20">
      <div className="p-6 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">
                Servicio
              </th>
              {showBarber && (
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">
                  Barbero
                </th>
              )}
              <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">
                Hora
              </th>
              <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-6 py-4">
                Monto
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sales.map((sale) => (
              <tr key={sale.id} className="hover:bg-muted/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary/20">
                      <Scissors className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm font-medium text-foreground">{sale.service}</span>
                  </div>
                </td>
                {showBarber && (
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-xs font-bold text-primary-foreground">
                        {sale.barber.charAt(0)}
                      </div>
                      <span className="text-sm text-foreground">{sale.barber}</span>
                    </div>
                  </td>
                )}
                <td className="px-6 py-4 text-sm text-muted-foreground">{sale.time}</td>
                <td className="px-6 py-4 text-sm font-semibold text-primary text-right">
                  ${sale.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
