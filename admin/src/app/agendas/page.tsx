'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { PlusCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { DataTable } from './data-table'
import { columns as createColumns } from './columns'
import { useToast } from '../../components/ui/use-toast'
import { AgendaItem, Event } from '../../types'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog'
import { AgendaForm } from './agenda-form'

export default function AgendasPage() {
    const [agendaItems, setAgendaItems] = useState<AgendaItem[]>([])
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [selectedItem, setSelectedItem] = useState<AgendaItem | null>(null)
    const { toast } = useToast()

    const fetchAgendaItems = useCallback(async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const response = await axios.get('http://localhost:5040/api/agendas', {
                headers: { Authorization: `Bearer ${token}` }
            })
            setAgendaItems(response.data)
        } catch (error) {
            console.error("Error fetching agenda items:", error)
            toast({
                variant: 'destructive',
                title: 'Error al cargar la agenda',
            })
        } finally {
            setLoading(false)
        }
    }, [toast])

    const fetchEvents = useCallback(async () => {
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
            })
        }
    }, [toast]);

    useEffect(() => {
        fetchAgendaItems()
        fetchEvents()
    }, [fetchAgendaItems, fetchEvents])

    const handleFormSuccess = () => {
        fetchAgendaItems()
        setIsFormOpen(false)
    }
    
    const handleEdit = (item: AgendaItem) => {
        setSelectedItem(item)
        setIsFormOpen(true)
    }

    const handleAddNew = () => {
        setSelectedItem(null)
        setIsFormOpen(true)
    }

    const handleDelete = async (itemId: number) => {
        if (!confirm('¿Estás seguro de que quieres eliminar este ítem de la agenda?')) return;
        try {
            const token = localStorage.getItem('admin_token')
            await axios.delete(`http://localhost:5040/api/agendas/${itemId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            toast({ title: 'Ítem eliminado' })
            fetchAgendaItems()
        } catch (error) {
            console.error("Error deleting agenda item:", error)
            toast({
                variant: 'destructive',
                title: 'Error al eliminar',
            })
        }
    }
    
    const columns = createColumns({ onEdit: handleEdit, onDelete: handleDelete, events });

    return (
        <>
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Agenda</h1>
                <div className="ml-auto flex items-center gap-2">
                    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="h-8 gap-1" onClick={handleAddNew}>
                                <PlusCircle className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                    Añadir Ítem
                                </span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{selectedItem ? 'Editar Ítem' : 'Añadir Nuevo Ítem'}</DialogTitle>
                            </DialogHeader>
                            <AgendaForm agendaItem={selectedItem} events={events} onSuccess={handleFormSuccess} />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Gestión de Agenda</CardTitle>
                    <CardDescription>Crea y edita los ítems de la agenda del evento.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns} data={agendaItems} isLoading={loading} />
                </CardContent>
            </Card>
        </>
    )
}
