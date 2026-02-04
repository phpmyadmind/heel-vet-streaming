'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { PlusCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { DataTable } from './data-table'
import { columns as createColumns } from './columns'
import { useToast } from '../../components/ui/use-toast'
import { Station } from '../../types'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog'
import { StationForm } from './station-form'

export default function StationsPage() {
    const [stations, setStations] = useState<Station[]>([])
    const [loading, setLoading] = useState(true)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [selectedStation, setSelectedStation] = useState<Station | null>(null)
    const { toast } = useToast()

    const fetchStations = useCallback(async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const response = await axios.get('http://localhost:5040/api/stations', {
                headers: { Authorization: `Bearer ${token}` }
            })
            setStations(response.data)
        } catch (error) {
            console.error("Error fetching stations:", error)
            toast({
                variant: 'destructive',
                title: 'Error al cargar estaciones',
            })
        } finally {
            setLoading(false)
        }
    }, [toast])

    useEffect(() => {
        fetchStations()
    }, [fetchStations])

    const handleFormSuccess = () => {
        fetchStations()
        setIsFormOpen(false)
    }
    
    const handleEdit = (station: Station) => {
        setSelectedStation(station)
        setIsFormOpen(true)
    }

    const handleAddNew = () => {
        setSelectedStation(null)
        setIsFormOpen(true)
    }

    const handleDelete = async (stationId: number) => {
        if (!confirm('¿Estás seguro de que quieres eliminar esta estación?')) return;
        try {
            const token = localStorage.getItem('admin_token')
            await axios.delete(`http://localhost:5040/api/stations/${stationId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            toast({ title: 'Estación eliminada' })
            fetchStations()
        } catch (error) {
            console.error("Error deleting station:", error)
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
                <h1 className="text-lg font-semibold md:text-2xl">Estaciones</h1>
                <div className="ml-auto flex items-center gap-2">
                    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="h-8 gap-1" onClick={handleAddNew}>
                                <PlusCircle className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                    Añadir Estación
                                </span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{selectedStation ? 'Editar Estación' : 'Añadir Nueva Estación'}</DialogTitle>
                            </DialogHeader>
                            <StationForm station={selectedStation} onSuccess={handleFormSuccess} />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Lista de Estaciones</CardTitle>
                    <CardDescription>Gestiona las estaciones del evento.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns} data={stations} isLoading={loading} />
                </CardContent>
            </Card>
        </>
    )
}
