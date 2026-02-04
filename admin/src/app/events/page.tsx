'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { PlusCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { DataTable } from './data-table'
import { columns as createColumns } from './columns'
import { useToast } from '../../components/ui/use-toast'
import { Event } from '../../types'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog'
import { EventForm } from './event-form'

export default function EventsPage() {
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
    const { toast } = useToast()

    const fetchEvents = useCallback(async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const response = await axios.get('http://localhost:5040/api/events', {
                headers: { Authorization: `Bearer ${token}` }
            })
            setEvents(response.data)
        } catch (error) {
            console.error("Error fetching events:", error)
            toast({
                variant: 'destructive',
                title: 'Error al cargar eventos',
                description: 'No se pudieron obtener los datos de los eventos.',
            })
        } finally {
            setLoading(false)
        }
    }, [toast])

    useEffect(() => {
        fetchEvents()
    }, [fetchEvents])

    const handleFormSuccess = () => {
        fetchEvents()
        setIsFormOpen(false)
    }
    
    const handleEdit = (event: Event) => {
        setSelectedEvent(event)
        setIsFormOpen(true)
    }

    const handleAddNew = () => {
        setSelectedEvent(null)
        setIsFormOpen(true)
    }
    
    const handleToggleActive = async (eventId: number, currentStatus: boolean) => {
        try {
            const token = localStorage.getItem('admin_token')
            await axios.put(`http://localhost:5040/api/events/${eventId}/toggle-active`, 
                { activo: !currentStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            )
            toast({ title: 'Estado del evento actualizado' })
            fetchEvents()
        } catch (error) {
             console.error("Error toggling event active state:", error)
            toast({
                variant: 'destructive',
                title: 'Error al actualizar',
                description: 'No se pudo cambiar el estado del evento.',
            })
        }
    };

    const handleDelete = async (eventId: number) => {
        if (!confirm('¿Estás seguro de que quieres eliminar este evento? Se eliminarán todos los datos asociados.')) return;
        try {
            const token = localStorage.getItem('admin_token')
            await axios.delete(`http://localhost:5040/api/events/${eventId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            toast({ title: 'Evento eliminado' })
            fetchEvents()
        } catch (error) {
            console.error("Error deleting event:", error)
            toast({
                variant: 'destructive',
                title: 'Error al eliminar',
                description: 'No se pudo eliminar el evento.',
            })
        }
    }
    
    const columns = createColumns({ onEdit: handleEdit, onDelete: handleDelete, onToggleActive: handleToggleActive });

    return (
        <>
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Eventos</h1>
                <div className="ml-auto flex items-center gap-2">
                    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="h-8 gap-1" onClick={handleAddNew}>
                                <PlusCircle className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                    Añadir Evento
                                </span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{selectedEvent ? 'Editar Evento' : 'Añadir Nuevo Evento'}</DialogTitle>
                            </DialogHeader>
                            <EventForm event={selectedEvent} onSuccess={handleFormSuccess} />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Lista de Eventos</CardTitle>
                    <CardDescription>Gestiona todos los eventos del sistema.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns} data={events} isLoading={loading} />
                </CardContent>
            </Card>
        </>
    )
}
