'use client'

import { useForm, SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import axios from 'axios'

import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { useToast } from '../../components/ui/use-toast'
import { User } from '../../types'
import { useEffect } from 'react'

const formSchema = z.object({
    identificacion: z.string().min(1, 'La identificación es requerida'),
    nombre: z.string().min(2, 'El nombre es requerido'),
    email: z.string().email('Email inválido'),
    password: z.string().optional(),
    rol: z.enum(['admin', 'speaker', 'staff', 'usuario', 'director']),
    ciudad: z.string().optional(),
    cargo: z.string().optional(),
});

type UserFormData = z.infer<typeof formSchema>

interface UserFormProps {
    user?: User | null
    onSuccess: () => void
    defaultRole?: User['rol']
}

export function UserForm({ user, onSuccess, defaultRole = 'usuario' }: UserFormProps) {
    const { toast } = useToast()
    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<UserFormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            rol: user ? user.rol : defaultRole,
        },
    });
    
    useEffect(() => {
        if (user) {
            setValue('identificacion', user.identificacion);
            setValue('nombre', user.nombre);
            setValue('email', user.email);
            setValue('rol', user.rol);
            setValue('ciudad', user.ciudad || '');
            setValue('cargo', user.cargo || '');
        } else {
            setValue('rol', defaultRole);
        }
    }, [user, setValue, defaultRole]);

    const onSubmit: SubmitHandler<UserFormData> = async (data) => {
        try {
            const token = localStorage.getItem('admin_token')
            const config = { headers: { Authorization: `Bearer ${token}` } }
            const payload = { ...data };
            if (!payload.password) {
                delete payload.password; // No enviar la contraseña si está vacía
            }

            if (user) {
                // Actualizar
                await axios.put(`http://localhost:5040/api/users/${user.id}`, payload, config)
                toast({ title: "Usuario actualizado", description: "Los datos del usuario se han guardado." })
            } else {
                // Crear
                if(!payload.password) {
                    toast({ variant: 'destructive', title: "Error", description: "La contraseña es requerida para nuevos usuarios." });
                    return;
                }
                await axios.post('http://localhost:5040/api/auth/admin/register', payload, config)
                toast({ title: "Usuario creado", description: "El nuevo usuario ha sido añadido." })
            }
            onSuccess()
        } catch (error: any) {
            console.error('Failed to save user:', error)
            toast({
                variant: 'destructive',
                title: 'Error al guardar',
                description: error.response?.data?.message || 'No se pudo guardar el usuario.',
            })
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="identificacion" className="text-right">Identificación</Label>
                <div className="col-span-3">
                    <Input id="identificacion" {...register('identificacion')} />
                    {errors.identificacion && <p className="text-red-500 text-xs mt-1">{errors.identificacion.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="nombre" className="text-right">Nombre</Label>
                 <div className="col-span-3">
                    <Input id="nombre" {...register('nombre')} />
                    {errors.nombre && <p className="text-red-500 text-xs mt-1">{errors.nombre.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">Email</Label>
                 <div className="col-span-3">
                    <Input id="email" type="email" {...register('email')} />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="password" className="text-right">Contraseña</Label>
                <div className="col-span-3">
                    <Input id="password" type="password" {...register('password')} placeholder={user ? "Dejar en blanco para no cambiar" : "Requerida"} />
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="rol" className="text-right">Rol</Label>
                 <div className="col-span-3">
                    <Select onValueChange={(value) => setValue('rol', value as User['rol'])} value={watch('rol')}>
                        <SelectTrigger>
                            <SelectValue placeholder="Seleccionar rol" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="usuario">Usuario</SelectItem>
                            <SelectItem value="speaker">Speaker</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="staff">Staff</SelectItem>
                            <SelectItem value="director">Director</SelectItem>
                        </SelectContent>
                    </Select>
                    {errors.rol && <p className="text-red-500 text-xs mt-1">{errors.rol.message}</p>}
                </div>
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="cargo" className="text-right">Cargo</Label>
                <div className="col-span-3">
                    <Input id="cargo" {...register('cargo')} />
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="ciudad" className="text-right">Ciudad</Label>
                <div className="col-span-3">
                    <Input id="ciudad" {...register('ciudad')} />
                </div>
            </div>
            <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
                </Button>
            </div>
        </form>
    )
}
