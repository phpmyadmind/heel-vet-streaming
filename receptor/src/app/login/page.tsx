
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { useToast } from '../../components/ui/use-toast';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [nombre, setNombre] = useState('');
  const [cargo, setCargo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const token = localStorage.getItem('receptor_token');
    if (token) {
      navigate('/');
    }
  }, [navigate]);

  const handleVerifyUser = async (email: string) => {
    if (!email.includes('@')) return;
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5040'}/api/auth/verify-user`, { email });
      if (response.data.exists && response.data.user) {
        setNombre(response.data.user.nombre || '');
        setCargo(response.data.user.cargo || '');
      }
    } catch (error) {
      // No hacer nada si el usuario no existe, permite el registro
      console.log('Usuario no encontrado, se procederá a registrar.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || !email) {
      toast({
        variant: 'destructive',
        title: 'Campos requeridos',
        description: 'Por favor, introduce tu nombre y correo electrónico.',
      });
      return;
    }
    setIsLoading(true);

    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5040'}/api/auth/access`, {
        email,
        nombre,
        cargo,
      });

      if (response.data.token) {
        localStorage.setItem('receptor_token', response.data.token);
        localStorage.setItem('receptor_user', JSON.stringify(response.data.user));
        toast({
          title: response.data.action === 'register' ? 'Registro exitoso' : 'Inicio de sesión exitoso',
          description: '¡Bienvenido al evento!',
        });
        navigate('/');
      }
    } catch (error: any) {
      console.error('Login/Register failed:', error);
      toast({
        variant: 'destructive',
        title: 'Error de acceso',
        description: error.response?.data?.message || 'No se pudo acceder. Inténtalo de nuevo.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="mx-auto max-w-sm w-full">
        <CardHeader>
          <CardTitle className="text-2xl">Acceso al Evento</CardTitle>
          <CardDescription>
            Introduce tus datos para unirte a la transmisión.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@correo.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={(e) => handleVerifyUser(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="nombre">Nombre Completo</Label>
                <Input
                  id="nombre"
                  type="text"
                  placeholder="Tu Nombre"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cargo">Cargo (Opcional)</Label>
                <Input
                  id="cargo"
                  type="text"
                  placeholder="Tu Cargo"
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Ingresar al Evento'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
