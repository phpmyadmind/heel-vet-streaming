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
import { useToast } from '../../components/ui/use-toast'
import { Station } from '../../types'

const formSchema = z.object({
    nombre: z.string().min(2, 'El nombre es requerido'),
    orden: z.coerce.number().min(1, 'El orden es requerido'),
    headerText: z.string().optional(),
    problema: z.string().optional(),
    descripcion: z.string().optional(),
    videoUrl: z.string().url('Debe ser una URL válida').optional().or(z.literal('')),
});

type StationFormData = z.infer<typeof formSchema>

interface StationFormProps {
    station?: Station | null
    onSuccess: () => void
}

export function StationForm({ station, onSuccess }: StationFormProps) {
    const { toast } = useToast()
    const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<StationFormData>({
        resolver: zodResolver(formSchema),
    });
    
    useEffect(() => {
        if (station) {
            setValue('nombre', station.nombre);
            setValue('orden', station.orden);
            setValue('headerText', station.headerText || '');
            setValue('problema', station.problema || '');
            setValue('descripcion', station.descripcion || '');
            setValue('videoUrl', station.videoUrl || '');
        }
    }, [station, setValue]);

    const onSubmit = async (data: StationFormData) => {
        try {
            const token = localStorage.getItem('admin_token')
            const config = { headers: { Authorization: `Bearer ${token}` } }

            if (station) {
                await axios.put(`http://localhost:5040/api/stations/${station.id}`, data, config)
                toast({ title: "Estación actualizada" })
            } else {
                await axios.post('http://localhost:5040/api/stations', data, config)
                toast({ title: "Estación creada" })
            }
            onSuccess()
        } catch (error: any) {
            console.error('Failed to save station:', error)
            toast({
                variant: 'destructive',
                title: 'Error al guardar',
                description: error.response?.data?.message || 'No se pudo guardar la estación.',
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
                <Label htmlFor="orden" className="text-right">Orden</Label>
                <div className="col-span-3">
                    <Input id="orden" type="number" {...register('orden')} />
                    {errors.orden && <p className="text-red-500 text-xs mt-1">{errors.orden.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="headerText" className="text-right">Texto Cabecera</Label>
                <div className="col-span-3">
                    <Input id="headerText" {...register('headerText')} />
                </div>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="videoUrl" className="text-right">URL del Video</Label>
                <div className="col-span-3">
                    <Input id="videoUrl" {...register('videoUrl')} placeholder="https://example.com/video.mp4" />
                     {errors.videoUrl && <p className="text-red-500 text-xs mt-1">{errors.videoUrl.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="problema" className="text-right">Problema</Label>
                <div className="col-span-3">
                    <Textarea id="problema" {...register('problema')} />
                </div>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="descripcion" className="text-right">Descripción</Label>
                <div className="col-span-3">
                    <Textarea id="descripcion" {...register('descripcion')} />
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
