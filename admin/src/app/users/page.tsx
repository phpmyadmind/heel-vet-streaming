'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { PlusCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { DataTable } from './data-table'
import { columns as createColumns } from './columns'
import { useToast } from '../../components/ui/use-toast'
import { User } from '../../types'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog'
import { UserForm } from './user-form'

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const { toast } = useToast()

    const fetchUsers = useCallback(async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const response = await axios.get('http://localhost:5040/api/users', {
                headers: { Authorization: `Bearer ${token}` }
            })
            setUsers(response.data)
        } catch (error) {
            console.error("Error fetching users:", error)
            toast({
                variant: 'destructive',
                title: 'Error al cargar usuarios',
                description: 'No se pudieron obtener los datos de los usuarios.',
            })
        } finally {
            setLoading(false)
        }
    }, [toast])

    useEffect(() => {
        fetchUsers()
    }, [fetchUsers])

    const handleFormSuccess = () => {
        fetchUsers()
        setIsFormOpen(false)
    }
    
    const handleEdit = (user: User) => {
        setSelectedUser(user)
        setIsFormOpen(true)
    }

    const handleAddNew = () => {
        setSelectedUser(null)
        setIsFormOpen(true)
    }

    const handleDelete = async (userId: number) => {
        try {
            const token = localStorage.getItem('admin_token')
            await axios.delete(`http://localhost:5040/api/users/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            toast({ title: 'Usuario eliminado', description: 'El usuario ha sido eliminado correctamente.' })
            fetchUsers()
        } catch (error) {
            console.error("Error deleting user:", error)
            toast({
                variant: 'destructive',
                title: 'Error al eliminar',
                description: 'No se pudo eliminar el usuario.',
            })
        }
    }
    
    const columns = createColumns({ onEdit: handleEdit, onDelete: handleDelete });

    return (
        <>
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Usuarios</h1>
                <div className="ml-auto flex items-center gap-2">
                    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="h-8 gap-1" onClick={handleAddNew}>
                                <PlusCircle className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                    Añadir Usuario
                                </span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{selectedUser ? 'Editar Usuario' : 'Añadir Nuevo Usuario'}</DialogTitle>
                                <DialogDescription>
                                    {selectedUser ? 'Actualiza los datos del usuario.' : 'Completa el formulario para añadir un nuevo usuario.'}
                                </DialogDescription>
                            </DialogHeader>
                            <UserForm user={selectedUser} onSuccess={handleFormSuccess} />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Lista de Usuarios</CardTitle>
                    <CardDescription>Gestiona todos los usuarios del sistema.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns} data={users} isLoading={loading} />
                </CardContent>
            </Card>
        </>
    )
}
