import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { Header } from './Header'
import { useToast } from './ui/use-toast';
import { Loader2 } from 'lucide-react'

export default function ReceptorLayout() {
    const [isAuthCheckComplete, setIsAuthCheckComplete] = useState(false);
    const [isSurveyActive, setIsSurveyActive] = useState(false);
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { toast } = useToast();

    useEffect(() => {
        const token = localStorage.getItem('receptor_token');
        if (!token && pathname !== '/login') {
            navigate('/login');
        } else {
            setIsAuthCheckComplete(true);
        }
    }, [pathname, navigate]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsSurveyActive(true);
            toast({
                title: 'Encuesta disponible',
                description: 'La encuesta de satisfacción ya está activa.',
            })
        }, 1000 * 60 * 5);
        return () => clearTimeout(timer);
    }, [toast]);

    const handleLogout = () => {
        localStorage.removeItem('receptor_token');
        localStorage.removeItem('receptor_user');
        toast({
            title: 'Sesión cerrada',
            description: 'Has cerrado sesión exitosamente.',
        });
        navigate('/login');
    };

    if (pathname === '/login') {
        return <Outlet />;
    }
    
    if (!isAuthCheckComplete) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Verificando autenticación...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen min-h-[100dvh] bg-background">
            <Header 
                onLogout={handleLogout}
                isSurveyActive={isSurveyActive}
            />
            <main className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 bg-gray-100 dark:bg-gray-900">
                <Outlet />
            </main>
        </div>
    )
}
