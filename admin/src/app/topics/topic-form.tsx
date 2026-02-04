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
import { Topic, Event } from '../../types'

const formSchema = z.object({
    title: z.string().min(2, 'El título es requerido'),
    description: z.string().optional(),
    eventId: z.string().min(1, "El evento es requerido"),
});

type TopicFormData = z.infer<typeof formSchema>

interface TopicFormProps {
    topic?: Topic | null
    events: Event[]
    onSuccess: () => void
}

export function TopicForm({ topic, events, onSuccess }: TopicFormProps) {
    const { toast } = useToast()
    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<TopicFormData>({
        resolver: zodResolver(formSchema),
    });
    
    useEffect(() => {
        if (topic) {
            setValue('title', topic.title);
            setValue('description', topic.description || '');
            setValue('eventId', String(topic.eventId));
        }
    }, [topic, setValue]);

    const onSubmit = async (data: TopicFormData) => {
        try {
            const token = localStorage.getItem('admin_token')
            const config = { headers: { Authorization: `Bearer ${token}` } }
            const payload = { ...data, eventId: Number(data.eventId) };

            if (topic) {
                await axios.put(`http://localhost:5040/api/topics/${topic.id}`, payload, config)
                toast({ title: "Tema actualizado" })
            } else {
                await axios.post('http://localhost:5040/api/topics', payload, config)
                toast({ title: "Tema creado" })
            }
            onSuccess()
        } catch (error: any) {
            console.error('Failed to save topic:', error)
            toast({
                variant: 'destructive',
                title: 'Error al guardar',
                description: error.response?.data?.message || 'No se pudo guardar el tema.',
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
