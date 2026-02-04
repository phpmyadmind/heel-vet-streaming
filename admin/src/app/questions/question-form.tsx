'use client'

import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import axios from 'axios'
import { useEffect } from 'react'

import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import { Label } from '../../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { Checkbox } from '../../components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '../../components/ui/radio-group'
import { useToast } from '../../components/ui/use-toast'
import { Question, Station, User } from '../../types'
import { PlusCircle, Trash2 } from 'lucide-react'

const formSchema = z.object({
    texto: z.string().min(5, 'El texto es requerido'),
    tipo: z.enum(['simple', 'multiple']),
    estacionId: z.string().min(1, "La estación es requerida"),
    speakerId: z.string().optional(),
    opciones: z.array(z.object({ value: z.string().min(1, 'La opción no puede estar vacía') })).min(2, 'Debe haber al menos 2 opciones'),
    respuestaCorrecta: z.union([z.string(), z.array(z.string())]).refine(val => {
        if (Array.isArray(val)) return val.length > 0;
        return val !== '';
    }, { message: 'Se requiere al menos una respuesta correcta' })
});

type QuestionFormData = z.infer<typeof formSchema>

interface QuestionFormProps {
    question?: Question | null
    stations: Station[]
    speakers: User[]
    onSuccess: () => void
}

export function QuestionForm({ question, stations, speakers, onSuccess }: QuestionFormProps) {
    const { toast } = useToast()
    const { register, handleSubmit, control, setValue, watch, formState: { errors } } = useForm<QuestionFormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            tipo: 'simple',
            opciones: [{ value: '' }, { value: '' }],
            respuestaCorrecta: '',
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "opciones",
    });

    const tipo = watch('tipo');

    useEffect(() => {
        if (question) {
            setValue('texto', question.texto);
            setValue('tipo', question.tipo);
            setValue('estacionId', String(question.estacionId));
            setValue('speakerId', question.speakerId ? String(question.speakerId) : '');
            setValue('opciones', question.opciones.map(opt => ({ value: opt })));
            setValue('respuestaCorrecta', question.respuestaIndices || '');
        }
    }, [question, setValue]);
    
    useEffect(() => {
        // Reset answer when type changes
        setValue('respuestaCorrecta', tipo === 'multiple' ? [] : '');
    }, [tipo, setValue]);


    const onSubmit = async (data: QuestionFormData) => {
        try {
            const token = localStorage.getItem('admin_token')
            const config = { headers: { Authorization: `Bearer ${token}` } }
            
            const payload = {
                ...data,
                estacionId: Number(data.estacionId),
                speakerId: data.speakerId ? Number(data.speakerId) : null,
                opciones: data.opciones.map(opt => opt.value),
            };

            if (question) {
                await axios.put(`http://localhost:5040/api/questions/${question.id}`, payload, config)
                toast({ title: "Pregunta actualizada" })
            } else {
                await axios.post('http://localhost:5040/api/questions', payload, config)
                toast({ title: "Pregunta creada" })
            }
            onSuccess()
        } catch (error: any) {
            console.error('Failed to save question:', error)
            toast({
                variant: 'destructive',
                title: 'Error al guardar',
                description: error.response?.data?.message || 'No se pudo guardar la pregunta.',
            })
        }
    }

    const handleCheckboxChange = (checked: boolean, value: string) => {
        const currentAnswers = (watch('respuestaCorrecta') as string[]) || [];
        if (checked) {
            setValue('respuestaCorrecta', [...currentAnswers, value]);
        } else {
            setValue('respuestaCorrecta', currentAnswers.filter(v => v !== value));
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <Textarea placeholder="Texto de la pregunta" {...register('texto')} className="h-24"/>
                    {errors.texto && <p className="text-red-500 text-xs">{errors.texto.message}</p>}

                    <Select onValueChange={(v) => setValue('tipo', v as 'simple' | 'multiple')} value={watch('tipo')}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="simple">Respuesta Única</SelectItem>
                            <SelectItem value="multiple">Respuesta Múltiple</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-4">
                    <Select onValueChange={(v) => setValue('estacionId', v)} value={watch('estacionId')}>
                        <SelectTrigger><SelectValue placeholder="Seleccionar Estación" /></SelectTrigger>
                        <SelectContent>
                            {stations.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.nombre}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     {errors.estacionId && <p className="text-red-500 text-xs">{errors.estacionId.message}</p>}

                    <Select onValueChange={(v) => setValue('speakerId', v)} value={watch('speakerId')}>
                        <SelectTrigger><SelectValue placeholder="Seleccionar Speaker (Opcional)" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="">Ninguno</SelectItem>
                            {speakers.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.nombre}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-4">
                <Label>Opciones y Respuesta Correcta</Label>
                {tipo === 'simple' && (
                     <RadioGroup onValueChange={(v) => setValue('respuestaCorrecta', v)} value={watch('respuestaCorrecta') as string}>
                        {fields.map((field, index) => (
                            <div key={field.id} className="flex items-center gap-2">
                                <RadioGroupItem value={String(index)} id={`r-${index}`} />
                                <Input {...register(`opciones.${index}.value`)} placeholder={`Opción ${index + 1}`} />
                                {fields.length > 2 && <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4"/></Button>}
                            </div>
                        ))}
                    </RadioGroup>
                )}

                {tipo === 'multiple' && (
                    <div className="space-y-2">
                        {fields.map((field, index) => (
                            <div key={field.id} className="flex items-center gap-2">
                                <Checkbox 
                                    id={`c-${index}`} 
                                    onCheckedChange={(checked) => handleCheckboxChange(Boolean(checked), String(index))}
                                    checked={(watch('respuestaCorrecta') as string[])?.includes(String(index))}
                                />
                                <Input {...register(`opciones.${index}.value`)} placeholder={`Opción ${index + 1}`} />
                                {fields.length > 2 && <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4"/></Button>}
                            </div>
                        ))}
                    </div>
                )}
                
                {errors.opciones && <p className="text-red-500 text-xs">Asegúrese que todas las opciones tengan texto.</p>}
                {errors.respuestaCorrecta && <p className="text-red-500 text-xs">{errors.respuestaCorrecta.message}</p>}
                
                {fields.length < 6 && (
                    <Button type="button" variant="outline" size="sm" onClick={() => append({ value: '' })} className="mt-2">
                        <PlusCircle className="mr-2 h-4 w-4"/> Añadir Opción
                    </Button>
                )}
            </div>

            <div className="flex justify-end">
                <Button type="submit">Guardar Pregunta</Button>
            </div>
        </form>
    )
}
