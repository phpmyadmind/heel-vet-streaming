
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

export default function AgendaPage() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Agenda del Evento</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Aquí se mostrará la agenda completa del evento.</p>
          {/* El contenido de la agenda se cargará aquí */}
        </CardContent>
      </Card>
    </div>
  );
}
