'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

export default function TemasPage() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Temas de Discusión</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Aquí se gestionarán los temas de discusión para el evento.</p>
          {/* Contenido de temas */}
        </CardContent>
      </Card>
    </div>
  );
}
