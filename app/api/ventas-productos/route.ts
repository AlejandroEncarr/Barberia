import { NextResponse } from 'next/server'
import { z } from 'zod'

import { supabaseAdmin } from '@/lib/supabase/server'

const itemSchema = z.object({
  producto_id: z.string().min(1),
  cantidad: z.number().int().min(1),
})

const createVentaProductosSchema = z.object({
  items: z.array(itemSchema).min(1),
  metodo_pago: z.string().optional().default('efectivo'),
  barbero_id: z.string().nullable().optional().default(null),
})

export async function POST(req: Request) {
  let body: unknown

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = createVentaProductosSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  // Fetch products to validate stock and compute totals
  const productIds = Array.from(new Set(parsed.data.items.map((i) => i.producto_id)))

  const { data: productos, error: productosError } = await supabaseAdmin
    .from('productos')
    .select('id, precio_venta, costo_unitario, stock')
    .in('id', productIds)

  if (productosError) {
    return NextResponse.json({ error: productosError.message }, { status: 500 })
  }

  const byId = new Map<string, (typeof productos)[number]>()
  for (const p of productos ?? []) byId.set(p.id, p)

  for (const item of parsed.data.items) {
    const p = byId.get(item.producto_id)
    if (!p) {
      return NextResponse.json({ error: `Producto not found: ${item.producto_id}` }, { status: 404 })
    }
    if ((p.stock ?? 0) < item.cantidad) {
      return NextResponse.json(
        { error: 'Stock insufficient', producto_id: item.producto_id },
        { status: 409 },
      )
    }
  }

  const totalVenta = parsed.data.items.reduce((acc, item) => {
    const p = byId.get(item.producto_id)!
    return acc + Number(p.precio_venta) * item.cantidad
  }, 0)

  // Create venta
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

  // Insert detalle_ventas
  const detalleRows = parsed.data.items.map((item) => {
    const p = byId.get(item.producto_id)!
    const precio = Number(p.precio_venta)
    const costo = p.costo_unitario == null ? 0 : Number(p.costo_unitario)
    const ganancia = (precio - costo) * item.cantidad

    return {
      venta_id: ventaId,
      producto_id: item.producto_id,
      tipo: 'producto',
      cantidad: item.cantidad,
      precio_cobrado: precio,
      comision_barbero: 0,
      ganancia_barberia: ganancia,
    }
  })

  const { error: detalleError } = await supabaseAdmin.from('detalle_ventas').insert(detalleRows)
  if (detalleError) {
    return NextResponse.json({ error: detalleError.message }, { status: 500 })
  }

  // Update stock (best-effort sequential)
  for (const item of parsed.data.items) {
    const p = byId.get(item.producto_id)!
    const nextStock = (p.stock ?? 0) - item.cantidad

    const { error: stockError } = await supabaseAdmin
      .from('productos')
      .update({ stock: nextStock })
      .eq('id', item.producto_id)

    if (stockError) {
      return NextResponse.json({ error: stockError.message }, { status: 500 })
    }
  }

  return NextResponse.json({ ok: true, venta_id: ventaId }, { status: 201 })
}
