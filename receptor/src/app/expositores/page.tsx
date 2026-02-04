
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

export default function ExpositoresPage() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Expositores del Evento</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Aquí se mostrará la lista de expositores.</p>
          {/* El contenido de los expositores se cargará aquí */}
        </CardContent>
      </Card>
    </div>
  );
}
