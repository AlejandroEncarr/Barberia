'use client'

import * as React from 'react'
import { Plus, Users, Phone, BadgeCheck, BadgeX, Pencil } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { toast } from '@/hooks/use-toast'

type Barbero = {
  id: string
  nombre: string
  telefono: string | null
  activo: boolean
  fecha_registro: string
}

async function fetchJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init)
  const json = await res.json().catch(() => ({}))

  if (!res.ok) {
    const msg = (json && typeof json === 'object' && 'error' in json && typeof (json as any).error === 'string')
      ? (json as any).error
      : 'Request failed'
    throw new Error(msg)
  }

  return json as T
}

export function BarberosClient() {
  const [barberos, setBarberos] = React.useState<Barbero[]>([])
  const [loading, setLoading] = React.useState(true)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Barbero | null>(null)

  const [nombre, setNombre] = React.useState('')
  const [telefono, setTelefono] = React.useState('')
  const [activo, setActivo] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const result = await fetchJson<{ data: Barbero[] }>('/api/barberos', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      })
      setBarberos(result.data)
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: e instanceof Error ? e.message : 'No se pudo cargar' })
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void load()
  }, [load])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!nombre.trim()) {
      toast({ variant: 'destructive', title: 'Falta nombre', description: 'El nombre es obligatorio' })
      return
    }

    setSaving(true)
    try {
      const isEdit = Boolean(editing)

      const result = await fetchJson<{ data: Barbero }>('/api/barberos', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEdit
            ? {
                id: editing!.id,
                nombre: nombre.trim(),
                telefono: telefono.trim() ? telefono.trim() : null,
                activo,
              }
            : {
                nombre: nombre.trim(),
                telefono: telefono.trim() ? telefono.trim() : null,
                activo,
              },
        ),
      })

      if (isEdit) {
        setBarberos((prev) => prev.map((b) => (b.id === result.data.id ? result.data : b)))
      } else {
        setBarberos((prev) => [result.data, ...prev])
      }

      setOpen(false)
      setEditing(null)
      setNombre('')
      setTelefono('')
      setActivo(true)

      toast({ title: isEdit ? 'Barbero actualizado' : 'Barbero registrado', description: result.data.nombre })
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: e instanceof Error ? e.message : 'No se pudo guardar' })
    } finally {
      setSaving(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setNombre('')
    setTelefono('')
    setActivo(true)
    setOpen(true)
  }

  function openEdit(barbero: Barbero) {
    setEditing(barbero)
    setNombre(barbero.nombre ?? '')
    setTelefono(barbero.telefono ?? '')
    setActivo(Boolean(barbero.activo))
    setOpen(true)
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Barberos</h1>
          <p className="text-muted-foreground mt-1">Gestiona tu equipo de trabajo</p>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button className="gap-2" onClick={openCreate}>
              <Plus className="size-4" />
              Nuevo barbero
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>{editing ? 'Editar barbero' : 'Registrar barbero'}</SheetTitle>
              <SheetDescription>
                {editing ? 'Actualiza los datos del barbero' : 'Completa los datos para crear el barbero'}
              </SheetDescription>
            </SheetHeader>

            <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4">
              <div className="grid gap-2">
                <Label htmlFor="nombre">Nombre</Label>
                <Input
                  id="nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Carlos López"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="telefono">Teléfono</Label>
                <Input
                  id="telefono"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="Opcional"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-muted/30 p-3">
                <div className="grid">
                  <Label htmlFor="activo">Activo</Label>
                  <span className="text-xs text-muted-foreground">Se mostrará para ventas</span>
                </div>
                <Switch id="activo" checked={activo} onCheckedChange={setActivo} />
              </div>

              <SheetFooter className="px-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOpen(false)
                    setEditing(null)
                  }}
                  disabled={saving}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Guardando...' : 'Guardar'}
                </Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {loading ? (
        <div className="text-muted-foreground">Cargando...</div>
      ) : barberos.length === 0 ? (
        <div className="text-muted-foreground">No hay barberos registrados</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {barberos.map((barbero) => {
            const avatar = barbero.nombre?.trim()?.[0]?.toUpperCase() ?? 'B'
            return (
              <div
                key={barbero.id}
                className="relative overflow-hidden rounded-[2rem] bg-card/60 backdrop-blur-md border border-border p-6 shadow-2xl shadow-black/20"
              >
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  className="absolute top-4 right-4"
                  onClick={() => openEdit(barbero)}
                  aria-label="Editar barbero"
                >
                  <Pencil className="size-4" />
                </Button>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-2xl font-bold text-primary-foreground">
                    {avatar}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-foreground truncate">{barbero.nombre}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      {barbero.activo ? (
                        <span className="inline-flex items-center gap-1">
                          <BadgeCheck className="size-4 text-orange-500" /> Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <BadgeX className="size-4" /> Inactivo
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-muted/30 p-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Phone className="w-4 h-4" />
                      <span className="text-xs">Teléfono</span>
                    </div>
                    <p className="text-sm font-semibold text-foreground truncate">
                      {barbero.telefono ?? '—'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-muted/30 p-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Users className="w-4 h-4" />
                      <span className="text-xs">ID</span>
                    </div>
                    <p className="text-sm font-semibold text-foreground truncate">{barbero.id}</p>
                  </div>
                </div>

                <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-pink-500/10 rounded-full blur-2xl" />
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-6">
        <Button variant="ghost" onClick={() => void load()} disabled={loading}>
          Actualizar
        </Button>
      </div>
    </div>
  )
}
