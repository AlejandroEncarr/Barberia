import { NextResponse } from 'next/server'
import { z } from 'zod'

import { supabaseAdmin } from '@/lib/supabase/server'

const querySchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
})

function parseFromTo(url: URL): { from?: string; to?: string } {
  const parsed = querySchema.safeParse({
    from: url.searchParams.get('from') ?? undefined,
    to: url.searchParams.get('to') ?? undefined,
  })

  if (!parsed.success) return {}
  return parsed.data
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const { from, to } = parseFromTo(url)

  let query = supabaseAdmin
    .from('detalle_ventas')
    .select(
      'id, tipo, cantidad, precio_cobrado, comision_barbero, ganancia_barberia, venta:ventas!inner(id, fecha, barbero:barberos(nombre)), servicio:servicios(nombre), producto:productos(nombre)',
    )

  if (from) {
    query = query.gte('ventas.fecha', from)
  }

  if (to) {
    query = query.lt('ventas.fecha', to)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const rows = data ?? []

  rows.sort((a: any, b: any) => {
    const da = a?.venta?.fecha ? new Date(a.venta.fecha).getTime() : 0
    const db = b?.venta?.fecha ? new Date(b.venta.fecha).getTime() : 0
    return db - da
  })

  let totalServicesIncome = 0
  let totalProductsIncome = 0
  let servicesCount = 0
  let productsSold = 0
  let commission = 0
  let businessEarnings = 0

  for (const r of rows) {
    const cantidad = Number((r as any).cantidad ?? 0)
    const precio = Number((r as any).precio_cobrado ?? 0)
    const rowTotal = precio * cantidad

    const tipo = (r as any).tipo as 'servicio' | 'producto'
    if (tipo === 'servicio') {
      totalServicesIncome += rowTotal
      servicesCount += cantidad
    } else if (tipo === 'producto') {
      totalProductsIncome += rowTotal
      productsSold += cantidad
    }

    commission += Number((r as any).comision_barbero ?? 0)
    businessEarnings += Number((r as any).ganancia_barberia ?? 0)
  }

  const totalIncome = totalServicesIncome + totalProductsIncome

  const recentServiceSales = rows
    .filter((r) => (r as any).tipo === 'servicio')
    .slice(0, 5)
    .map((r) => ({
      id: (r as any).id,
      service: (r as any).servicio?.nombre ?? 'Servicio',
      barber: (r as any).venta?.barbero?.nombre ?? '—',
      amount: Number((r as any).precio_cobrado ?? 0) * Number((r as any).cantidad ?? 0),
      date: (r as any).venta?.fecha ?? null,
    }))

  const recentProductSales = rows
    .filter((r) => (r as any).tipo === 'producto')
    .slice(0, 5)
    .map((r) => {
      const cantidad = Number((r as any).cantidad ?? 0)
      const name = (r as any).producto?.nombre ?? 'Producto'
      return {
        id: (r as any).id,
        product: cantidad > 1 ? `${name} x${cantidad}` : name,
        amount: Number((r as any).precio_cobrado ?? 0) * cantidad,
        date: (r as any).venta?.fecha ?? null,
      }
    })

  return NextResponse.json({
    data: {
      totals: {
        totalIncome,
        totalServicesIncome,
        totalProductsIncome,
        commission,
        businessEarnings,
        servicesCount,
        productsSold,
      },
      recentServiceSales,
      recentProductSales,
    },
  })
}
