import { Sidebar } from "@/components/sidebar"
import { BarberosClient } from "@/app/barberos/BarberosClient"

export default function BarberosPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="lg:pl-64">
        <div className="p-6 lg:p-10 pt-20 lg:pt-10">
          <BarberosClient />
        </div>
      </main>
    </div>
  )
}
