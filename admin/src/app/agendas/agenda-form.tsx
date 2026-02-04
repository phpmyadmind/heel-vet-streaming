'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import axios from 'axios'
import { useEffect } from 'react'

import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import { Label } from '../../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { useToast } from '../../components/ui/use-toast'
import { AgendaItem, Event } from '../../types'

const formSchema = z.object({
    time: z.string().min(1, 'La hora es requerida'),
    title: z.string().min(2, 'El título es requerido'),
    description: z.string().optional(),
    eventId: z.string().min(1, "El evento es requerido"),
});

type AgendaFormData = z.infer<typeof formSchema>

interface AgendaFormProps {
    agendaItem?: AgendaItem | null
    events: Event[]
    onSuccess: () => void
}

export function AgendaForm({ agendaItem, events, onSuccess }: AgendaFormProps) {
    const { toast } = useToast()
    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<AgendaFormData>({
        resolver: zodResolver(formSchema),
    });
    
    useEffect(() => {
        if (agendaItem) {
            setValue('time', agendaItem.time);
            setValue('title', agendaItem.title);
            setValue('description', agendaItem.description || '');
            setValue('eventId', String(agendaItem.eventId));
        }
    }, [agendaItem, setValue]);

    const onSubmit = async (data: AgendaFormData) => {
        try {
            const token = localStorage.getItem('admin_token')
            const config = { headers: { Authorization: `Bearer ${token}` } }
            const payload = { ...data, eventId: Number(data.eventId) };

            if (agendaItem) {
                await axios.put(`http://localhost:5040/api/agendas/${agendaItem.id}`, payload, config)
                toast({ title: "Ítem actualizado" })
            } else {
                await axios.post('http://localhost:5040/api/agendas', payload, config)
                toast({ title: "Ítem creado" })
            }
            onSuccess()
        } catch (error: any) {
            console.error('Failed to save agenda item:', error)
            toast({
                variant: 'destructive',
                title: 'Error al guardar',
                description: error.response?.data?.message || 'No se pudo guardar el ítem.',
            })
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="eventId" className="text-right">Evento</Label>
                 <div className="col-span-3">
                    <Select onValueChange={(value) => setValue('eventId', value)} value={watch('eventId')}>
                        <SelectTrigger>
                            <SelectValue placeholder="Seleccionar evento" />
                        </SelectTrigger>
                        <SelectContent>
                            {events.map(event => (
                                <SelectItem key={event.id} value={String(event.id)}>{event.nombre}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors.eventId && <p className="text-red-500 text-xs mt-1">{errors.eventId.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="time" className="text-right">Hora</Label>
                <div className="col-span-3">
                    <Input id="time" {...register('time')} placeholder="Ej: 09:00 AM" />
                    {errors.time && <p className="text-red-500 text-xs mt-1">{errors.time.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">Título</Label>
                 <div className="col-span-3">
                    <Input id="title" {...register('title')} />
                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">Descripción</Label>
                <div className="col-span-3">
                    <Textarea id="description" {...register('description')} />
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
