'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { PlusCircle } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { DataTable } from './data-table'
import { columns as createColumns } from './columns'
import { useToast } from '../../components/ui/use-toast'
import { Question, Station, User } from '../../types'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog'
import { QuestionForm } from './question-form'

export default function QuestionsPage() {
    const [questions, setQuestions] = useState<Question[]>([])
    const [stations, setStations] = useState<Station[]>([])
    const [speakers, setSpeakers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null)
    const { toast } = useToast()

    const fetchData = useCallback(async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const [questionsRes, stationsRes, speakersRes] = await Promise.all([
                axios.get('http://localhost:5040/api/questions', config),
                axios.get('http://localhost:5040/api/stations', config),
                axios.get('http://localhost:5040/api/users?rol=speaker', config)
            ]);
            setQuestions(questionsRes.data)
            setStations(stationsRes.data)
            setSpeakers(speakersRes.data)
        } catch (error) {
            console.error("Error fetching data:", error)
            toast({
                variant: 'destructive',
                title: 'Error al cargar datos',
            })
        } finally {
            setLoading(false)
        }
    }, [toast])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const handleFormSuccess = () => {
        fetchData()
        setIsFormOpen(false)
    }
    
    const handleEdit = (question: Question) => {
        setSelectedQuestion(question)
        setIsFormOpen(true)
    }

    const handleAddNew = () => {
        setSelectedQuestion(null)
        setIsFormOpen(true)
    }

    const handleDelete = async (questionId: number) => {
        if (!confirm('¿Estás seguro de que quieres eliminar esta pregunta?')) return;
        try {
            const token = localStorage.getItem('admin_token')
            await axios.delete(`http://localhost:5040/api/questions/${questionId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            toast({ title: 'Pregunta eliminada' })
            fetchData()
        } catch (error) {
            console.error("Error deleting question:", error)
            toast({
                variant: 'destructive',
                title: 'Error al eliminar',
            })
        }
    }
    
    const columns = createColumns({ onEdit: handleEdit, onDelete: handleDelete, stations });

    return (
        <>
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Preguntas</h1>
                <div className="ml-auto flex items-center gap-2">
                    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm" className="h-8 gap-1" onClick={handleAddNew}>
                                <PlusCircle className="h-3.5 w-3.5" />
                                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                    Añadir Pregunta
                                </span>
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl">
                            <DialogHeader>
                                <DialogTitle>{selectedQuestion ? 'Editar Pregunta' : 'Añadir Nueva Pregunta'}</DialogTitle>
                            </DialogHeader>
                            <QuestionForm 
                                question={selectedQuestion} 
                                stations={stations}
                                speakers={speakers}
                                onSuccess={handleFormSuccess} 
                            />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Gestión de Preguntas</CardTitle>
                    <CardDescription>Crea y edita las preguntas para cada estación.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns} data={questions} isLoading={loading} />
                </CardContent>
            </Card>
        </>
    )
}
