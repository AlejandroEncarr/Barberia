import { NextResponse } from 'next/server'
import { z } from 'zod'

import { supabaseAdmin } from '@/lib/supabase/server'

const createProductoSchema = z.object({
  nombre: z.string().min(1),
  precio_venta: z.number().finite(),
  costo_unitario: z.number().finite(),
  stock: z.number().int().min(0),
})

const updateProductoSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  precio_venta: z.number().finite(),
  costo_unitario: z.number().finite(),
  stock: z.number().int().min(0),
})

const deleteProductoSchema = z.object({
  id: z.string().min(1),
})

const stockSchema = z.object({
  id: z.string().min(1),
  delta: z.number().int(),
})

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('productos')
    .select('id, nombre, precio_venta, costo_unitario, stock, fecha_actualizacion')
    .order('fecha_actualizacion', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ data })
}

export async function POST(req: Request) {
  let body: unknown

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = createProductoSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const payload = {
    nombre: parsed.data.nombre,
    precio_venta: parsed.data.precio_venta,
    costo_unitario: parsed.data.costo_unitario,
    stock: parsed.data.stock,
  }

  const { data, error } = await supabaseAdmin
    .from('productos')
    .insert(payload)
    .select('id, nombre, precio_venta, costo_unitario, stock, fecha_actualizacion')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ data }, { status: 201 })
}

export async function PATCH(req: Request) {
  let body: unknown

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (body && typeof body === 'object' && 'delta' in (body as any)) {
    const parsed = stockSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 },
      )
    }

    const { data: current, error: currentError } = await supabaseAdmin
      .from('productos')
      .select('stock')
      .eq('id', parsed.data.id)
      .single()

    if (currentError) {
      return NextResponse.json({ error: currentError.message }, { status: 500 })
    }

    const nextStock = (current?.stock ?? 0) + parsed.data.delta
    if (nextStock < 0) {
      return NextResponse.json({ error: 'Stock insufficient' }, { status: 409 })
    }

    const { data, error } = await supabaseAdmin
      .from('productos')
      .update({ stock: nextStock })
      .eq('id', parsed.data.id)
      .select('id, nombre, precio_venta, costo_unitario, stock, fecha_actualizacion')
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 200 })
  }

  const parsed = updateProductoSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const payload = {
    nombre: parsed.data.nombre,
    precio_venta: parsed.data.precio_venta,
    costo_unitario: parsed.data.costo_unitario,
    stock: parsed.data.stock,
  }

  const { data, error } = await supabaseAdmin
    .from('productos')
    .update(payload)
    .eq('id', parsed.data.id)
    .select('id, nombre, precio_venta, costo_unitario, stock, fecha_actualizacion')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ data }, { status: 200 })
}

export async function DELETE(req: Request) {
  let body: unknown

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = deleteProductoSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const { error } = await supabaseAdmin.from('productos').delete().eq('id', parsed.data.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true }, { status: 200 })
}
