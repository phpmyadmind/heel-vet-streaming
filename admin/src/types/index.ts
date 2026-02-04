export interface User {
    id: number;
    identificacion: string;
    nombre: string;
    ciudad: string | null;
    cargo: string | null;
    email: string;
    rol: 'usuario' | 'admin' | 'speaker' | 'staff' | 'director';
    eventoId: number | null;
}

export interface Event {
    id: number;
    nombre: string;
    descripcion: string | null;
    fechaInicio: string | null;
    fechaFin: string | null;
    activo: boolean;
}

export interface Station {
    id: number;
    nombre: string;
    orden: number;
    problema: string | null;
    videoUrl: string | null;
    descripcion: string | null;
    headerText: string | null;
}

export interface Question {
    id: number;
    texto: string;
    tipo: 'simple' | 'multiple';
    opciones: string[];
    respuestaCorrecta: string | string[];
    respuestaIndices?: string | string[]; // For UI binding
    speakerId: number | null;
    estacionId: number;
    eventoId: number | null;
}

export interface Topic {
    id: number;
    title: string;
    description: string | null;
    eventId: number | null;
}

export interface AgendaItem {
    id: number;
    time: string;
    title: string;
    description: string | null;
    eventId: number | null;
}

export interface SurveyResponse {
    id: number;
    feedback: string;
    userId: number;
    userNombre?: string;
    createdAt: string;
}
