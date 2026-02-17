import { NextResponse } from 'next/server'
import { z } from 'zod'

import { supabaseAdmin } from '@/lib/supabase/server'

const itemSchema = z.object({
  servicio_id: z.string().min(1),
  precio_cobrado: z.number().finite(),
  cantidad: z.number().int().min(1).optional().default(1),
})

const createVentaServiciosSchema = z.object({
  barbero_id: z.string().min(1),
  items: z.array(itemSchema).min(1),
  metodo_pago: z.string().optional().default('efectivo'),
})

export async function POST(req: Request) {
  let body: unknown

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = createVentaServiciosSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const totalVenta = parsed.data.items.reduce(
    (acc, item) => acc + item.precio_cobrado * item.cantidad,
    0,
  )

  const { data: venta, error: ventaError } = await supabaseAdmin
    .from('ventas')
    .insert({
      barbero_id: parsed.data.barbero_id,
      total_venta: totalVenta,
      metodo_pago: parsed.data.metodo_pago,
    })
    .select('id')
    .single()

  if (ventaError) {
    return NextResponse.json({ error: ventaError.message }, { status: 500 })
  }

  const ventaId = venta.id as string

  const detalleRows = parsed.data.items.map((item) => {
    const comision = item.precio_cobrado * item.cantidad * 0.5
    const ganancia = item.precio_cobrado * item.cantidad - comision

    return {
      venta_id: ventaId,
      servicio_id: item.servicio_id,
      tipo: 'servicio',
      cantidad: item.cantidad,
      precio_cobrado: item.precio_cobrado,
      comision_barbero: comision,
      ganancia_barberia: ganancia,
    }
  })

  const { error: detalleError } = await supabaseAdmin
    .from('detalle_ventas')
    .insert(detalleRows)

  if (detalleError) {
    return NextResponse.json({ error: detalleError.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true, venta_id: ventaId }, { status: 201 })
}
