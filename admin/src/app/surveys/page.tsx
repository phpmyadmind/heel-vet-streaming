'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card'
import { DataTable } from './data-table'
import { columns as createColumns } from './columns'
import { useToast } from '../../components/ui/use-toast'
import { SurveyResponse } from '../../types'

export default function SurveysPage() {
    const [responses, setResponses] = useState<SurveyResponse[]>([])
    const [loading, setLoading] = useState(true)
    const { toast } = useToast()

    const fetchResponses = useCallback(async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('admin_token')
            const response = await axios.get('http://localhost:5040/api/surveys', {
                headers: { Authorization: `Bearer ${token}` }
            })
            setResponses(response.data)
        } catch (error) {
            console.error("Error fetching survey responses:", error)
            toast({
                variant: 'destructive',
                title: 'Error al cargar respuestas',
            })
        } finally {
            setLoading(false)
        }
    }, [toast])

    useEffect(() => {
        fetchResponses()
    }, [fetchResponses])

    const columns = createColumns();

    return (
        <>
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Encuestas</h1>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Respuestas de Encuesta</CardTitle>
                    <CardDescription>Visualiza el feedback de los participantes del evento.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns} data={responses} isLoading={loading} />
                </CardContent>
            </Card>
        </>
    )
}
