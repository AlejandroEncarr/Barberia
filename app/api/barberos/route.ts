import { NextResponse } from 'next/server'
import { z } from 'zod'

import { supabaseAdmin } from '@/lib/supabase/server'

const createBarberoSchema = z.object({
  nombre: z.string().min(1),
  telefono: z.string().optional().nullable(),
  activo: z.boolean().optional().default(true),
})

const updateBarberoSchema = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  telefono: z.string().optional().nullable(),
  activo: z.boolean(),
})

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('barberos')
    .select('id, nombre, telefono, activo, fecha_registro')
    .order('fecha_registro', { ascending: false })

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

  const parsed = createBarberoSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const payload = {
    nombre: parsed.data.nombre,
    telefono: parsed.data.telefono ?? null,
    activo: parsed.data.activo ?? true,
  }

  const { data, error } = await supabaseAdmin
    .from('barberos')
    .insert(payload)
    .select('id, nombre, telefono, activo, fecha_registro')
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

  const parsed = updateBarberoSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const payload = {
    nombre: parsed.data.nombre,
    telefono: parsed.data.telefono ?? null,
    activo: parsed.data.activo,
  }

  const { data, error } = await supabaseAdmin
    .from('barberos')
    .update(payload)
    .eq('id', parsed.data.id)
    .select('id, nombre, telefono, activo, fecha_registro')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ data }, { status: 200 })
}
