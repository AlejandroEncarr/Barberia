import { NextResponse } from 'next/server'
import { z } from 'zod'

import { supabaseAdmin } from '@/lib/supabase/server'

const createServicioSchema = z.object({
  nombre: z.string().min(1),
  precio_sugerido: z.number().finite(),
  duracion: z.string().optional().nullable(),
  descripcion: z.string().optional().nullable(),
})

const updateServicioSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  precio_sugerido: z.number().finite(),
  duracion: z.string().optional().nullable(),
  descripcion: z.string().optional().nullable(),
})

const deleteServicioSchema = z.object({
  id: z.string().min(1),
})

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('servicios')
    .select('id, nombre, precio_sugerido, duracion, descripcion')
    .order('nombre', { ascending: true })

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

  const parsed = createServicioSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const payload = {
    nombre: parsed.data.nombre,
    precio_sugerido: parsed.data.precio_sugerido,
    duracion: parsed.data.duracion ?? null,
    descripcion: parsed.data.descripcion ?? null,
  }

  const { data, error } = await supabaseAdmin
    .from('servicios')
    .insert(payload)
    .select('id, nombre, precio_sugerido, duracion, descripcion')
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

  const parsed = updateServicioSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const payload = {
    nombre: parsed.data.nombre,
    precio_sugerido: parsed.data.precio_sugerido,
    duracion: parsed.data.duracion ?? null,
    descripcion: parsed.data.descripcion ?? null,
  }

  const { data, error } = await supabaseAdmin
    .from('servicios')
    .update(payload)
    .eq('id', parsed.data.id)
    .select('id, nombre, precio_sugerido, duracion, descripcion')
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

  const parsed = deleteServicioSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const { error } = await supabaseAdmin.from('servicios').delete().eq('id', parsed.data.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true }, { status: 200 })
}
