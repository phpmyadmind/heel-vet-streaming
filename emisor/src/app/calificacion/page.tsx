'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Button } from '../../components/ui/button';

export default function CalificacionPage() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Calificación del Evento</CardTitle>
          <p className="text-sm text-muted-foreground">Pregunta de satisfacción abierta con respecto al evento.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid w-full gap-1.5">
            <Label htmlFor="feedback">Tu opinión</Label>
            <Textarea placeholder="Escribe tus comentarios aquí..." id="feedback" />
          </div>
          <Button>Enviar Calificación</Button>
        </CardContent>
      </Card>
    </div>
  );
}
