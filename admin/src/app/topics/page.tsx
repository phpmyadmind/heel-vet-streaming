'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { PlusCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { DataTable } from './data-table'
import { columns as createColumns } from './columns'
import { useToast } from '../../components/ui/use-toast'
import { Topic, Event } from '../../types'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog'
import { TopicForm } from './topic-form'

export default function TopicsPage() {
    const [topics, setTopics] = useState<Topic[]>([])
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
    const { toast } = useToast()

    const fetchTopics = useCallback(async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const response = await axios.get('http://localhost:5040/api/topics', {
                headers: { Authorization: `Bearer ${token}` }
            })
            setTopics(response.data)
        } catch (error) {
            console.error("Error fetching topics:", error)
            toast({
                variant: 'destructive',
                title: 'Error al cargar los temas',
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
        fetchTopics()
        fetchEvents()
    }, [fetchTopics, fetchEvents])

    const handleFormSuccess = () => {
        fetchTopics()
        setIsFormOpen(false)
    }
    
    const handleEdit = (topic: Topic) => {
        setSelectedTopic(topic)
        setIsFormOpen(true)
    }

    const handleAddNew = () => {
        setSelectedTopic(null)
        setIsFormOpen(true)
    }

    const handleDelete = async (topicId: number) => {
        if (!confirm('¿Estás seguro de que quieres eliminar este tema?')) return;
        try {
            const token = localStorage.getItem('admin_token')
            await axios.delete(`http://localhost:5040/api/topics/${topicId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            toast({ title: 'Tema eliminado' })
            fetchTopics()
        } catch (error) {
            console.error("Error deleting topic:", error)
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
                <h1 className="text-lg font-semibold md:text-2xl">Temario</h1>
                <div className="ml-auto flex items-center gap-2">
                    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="h-8 gap-1" onClick={handleAddNew}>
                                <PlusCircle className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                    Añadir Tema
                                </span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{selectedTopic ? 'Editar Tema' : 'Añadir Nuevo Tema'}</DialogTitle>
                            </DialogHeader>
                            <TopicForm topic={selectedTopic} events={events} onSuccess={handleFormSuccess} />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Gestión de Temas</CardTitle>
                    <CardDescription>Crea y edita los temas de discusión del evento.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns} data={topics} isLoading={loading} />
                </CardContent>
            </Card>
        </>
    )
}
