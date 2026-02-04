'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { PlusCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { DataTable } from '../users/data-table'
import { columns as createColumns } from '../users/columns'
import { useToast } from '../../components/ui/use-toast'
import { User } from '../../types'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog'
import { UserForm } from '../users/user-form'

export default function SpeakersPage() {
    const [speakers, setSpeakers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const { toast } = useToast()

    const fetchSpeakers = useCallback(async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const response = await axios.get('http://localhost:5040/api/users?rol=speaker', {
                headers: { Authorization: `Bearer ${token}` }
            })
            setSpeakers(response.data)
        } catch (error) {
            console.error("Error fetching speakers:", error)
            toast({
                variant: 'destructive',
                title: 'Error al cargar speakers',
            })
        } finally {
            setLoading(false)
        }
    }, [toast])

    useEffect(() => {
        fetchSpeakers()
    }, [fetchSpeakers])

    const handleFormSuccess = () => {
        fetchSpeakers()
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
        if (!confirm('¿Estás seguro de que quieres eliminar este speaker?')) return;
        try {
            const token = localStorage.getItem('admin_token')
            await axios.delete(`http://localhost:5040/api/users/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            toast({ title: 'Speaker eliminado' })
            fetchSpeakers()
        } catch (error) {
            console.error("Error deleting speaker:", error)
            toast({
                variant: 'destructive',
                title: 'Error al eliminar',
            })
        }
    }
    
    const columns = createColumns({ onEdit: handleEdit, onDelete: handleDelete });

    return (
        <>
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Speakers / Expositores</h1>
                <div className="ml-auto flex items-center gap-2">
                    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="h-8 gap-1" onClick={handleAddNew}>
                                <PlusCircle className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                    Añadir Speaker
                                </span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{selectedUser ? 'Editar Speaker' : 'Añadir Nuevo Speaker'}</DialogTitle>
                            </DialogHeader>
                            <UserForm user={selectedUser} onSuccess={handleFormSuccess} defaultRole="speaker" />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Lista de Speakers</CardTitle>
                    <CardDescription>Gestiona los speakers y expositores del evento.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns} data={speakers} isLoading={loading} />
                </CardContent>
            </Card>
        </>
    )
}
