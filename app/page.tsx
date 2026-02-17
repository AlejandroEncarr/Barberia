import { Sidebar } from "@/components/sidebar"
import { DashboardClient } from "@/app/DashboardClient"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      {/* Main content */}
      <main className="lg:pl-64">
        <div className="p-6 lg:p-10 pt-20 lg:pt-10">
          <DashboardClient />
        </div>
      </main>
    </div>
  )
}
