
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Button } from '../../components/ui/button';

export default function EncuestaPage() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Encuesta de Satisfacción</CardTitle>
          <p className="text-sm text-muted-foreground">Tu opinión es muy importante para nosotros.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid w-full gap-1.5">
            <Label htmlFor="feedback">¿Qué te ha parecido el evento?</Label>
            <Textarea placeholder="Escribe tus comentarios aquí..." id="feedback" />
          </div>
          <Button>Enviar Encuesta</Button>
        </CardContent>
      </Card>
    </div>
  );
}
