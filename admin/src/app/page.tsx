'use client'

import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { BarChart, LineChart, Users, Activity } from 'lucide-react'
import { Bar, BarChart as RechartsBarChart, Line, LineChart as RechartsLineChart, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useState, useEffect } from 'react';
import axios from 'axios';

const userChartData = [
  { name: 'Ene', users: 12 },
  { name: 'Feb', users: 19 },
  { name: 'Mar', users: 3 },
  { name: 'Abr', users: 5 },
  { name: 'May', users: 2 },
  { name: 'Jun', users: 3 },
];

const activityChartData = [
  { name: 'Lunes', activity: 240 },
  { name: 'Martes', activity: 139 },
  { name: 'Miércoles', activity: 980 },
  { name: 'Jueves', activity: 390 },
  { name: 'Viernes', activity: 480 },
  { name: 'Sábado', activity: 380 },
  { name: 'Domingo', activity: 430 },
];

export default function DashboardPage() {
    const [stats, setStats] = useState({ totalUsuarios: 0, usuariosCompletados: 0, porcentajeCompletacion: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('admin_token');
                const response = await axios.get('http://localhost:5040/api/dashboard/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStats(response.data);
            } catch (error) {
                console.error("Error fetching stats:", error);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
          <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Usuarios Totales</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsuarios}</div>
                <p className="text-xs text-muted-foreground">Usuarios registrados en el sistema</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Usuarios Completados</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.usuariosCompletados}</div>
                 <p className="text-xs text-muted-foreground">Han completado todas las estaciones</p>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tasa de Finalización</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.porcentajeCompletacion.toFixed(2)}%</div>
                <p className="text-xs text-muted-foreground">Porcentaje de usuarios que completaron</p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Nuevos Usuarios</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={350}>
                  <RechartsBarChart data={userChartData}>
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                    <Tooltip />
                    <Bar dataKey="users" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-primary" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Actividad Reciente</CardTitle>
              </CardHeader>
              <CardContent>
                 <ResponsiveContainer width="100%" height={350}>
                    <RechartsLineChart data={activityChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip />
                        <Line type="monotone" dataKey="activity" stroke="currentColor" className="stroke-primary" />
                    </RechartsLineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
    )
}
