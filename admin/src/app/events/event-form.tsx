'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import axios from 'axios'
import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import { Label } from '../../components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover'
import { Calendar } from '../../components/ui/calendar'
import { useToast } from '../../components/ui/use-toast'
import { Event } from '../../types'
import { cn } from '../../lib/utils'
import { Calendar as CalendarIcon } from 'lucide-react'


const formSchema = z.object({
    nombre: z.string().min(2, 'El nombre es requerido'),
    descripcion: z.string().optional(),
    fechaInicio: z.date().optional(),
    fechaFin: z.date().optional(),
});

type EventFormData = z.infer<typeof formSchema>

interface EventFormProps {
    event?: Event | null
    onSuccess: () => void
}

export function EventForm({ event, onSuccess }: EventFormProps) {
    const { toast } = useToast()
    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<EventFormData>({
        resolver: zodResolver(formSchema),
    });
    
    const [fechaInicio, setFechaInicio] = useState<Date | undefined>(undefined);
    const [fechaFin, setFechaFin] = useState<Date | undefined>(undefined);

    useEffect(() => {
        if (event) {
            setValue('nombre', event.nombre);
            setValue('descripcion', event.descripcion || '');
            if(event.fechaInicio) {
                const date = new Date(event.fechaInicio);
                setFechaInicio(date);
                setValue('fechaInicio', date);
            }
             if(event.fechaFin) {
                const date = new Date(event.fechaFin);
                setFechaFin(date);
                setValue('fechaFin', date);
            }
        }
    }, [event, setValue]);

    const handleSetFechaInicio = (date: Date | undefined) => {
        setFechaInicio(date);
        setValue('fechaInicio', date);
    }
    
    const handleSetFechaFin = (date: Date | undefined) => {
        setFechaFin(date);
        setValue('fechaFin', date);
    }

    const onSubmit = async (data: EventFormData) => {
        try {
            const token = localStorage.getItem('admin_token')
            const config = { headers: { Authorization: `Bearer ${token}` } }
            const payload = { 
                ...data,
                fechaInicio: data.fechaInicio ? data.fechaInicio.toISOString().split('T')[0] : null,
                fechaFin: data.fechaFin ? data.fechaFin.toISOString().split('T')[0] : null,
            };

            if (event) {
                await axios.put(`http://localhost:5040/api/events/${event.id}`, payload, config)
                toast({ title: "Evento actualizado" })
            } else {
                await axios.post('http://localhost:5040/api/events', payload, config)
                toast({ title: "Evento creado" })
            }
            onSuccess()
        } catch (error: any) {
            console.error('Failed to save event:', error)
            toast({
                variant: 'destructive',
                title: 'Error al guardar',
                description: error.response?.data?.message || 'No se pudo guardar el evento.',
            })
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="nombre" className="text-right">Nombre</Label>
                 <div className="col-span-3">
                    <Input id="nombre" {...register('nombre')} />
                    {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre.message}</p>}
                </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="descripcion" className="text-right">Descripción</Label>
                <div className="col-span-3">
                    <Textarea id="descripcion" {...register('descripcion')} />
                </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="fechaInicio" className="text-right">Fecha Inicio</Label>
                <div className="col-span-3">
                     <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className={cn(
                            "w-full justify-start text-left font-normal",
                            !fechaInicio && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {fechaInicio ? format(fechaInicio, "PPP", { locale: es }) : <span>Elige una fecha</span>}
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                        <Calendar
                            mode="single"
                            selected={fechaInicio}
                            onSelect={handleSetFechaInicio}
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="fechaFin" className="text-right">Fecha Fin</Label>
                <div className="col-span-3">
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className={cn(
                            "w-full justify-start text-left font-normal",
                            !fechaFin && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {fechaFin ? format(fechaFin, "PPP", { locale: es }) : <span>Elige una fecha</span>}
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                        <Calendar
                            mode="single"
                            selected={fechaFin}
                            onSelect={handleSetFechaFin}
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Guardando...' : 'Guardar'}
                </Button>
            </div>
        </form>
    )
}
