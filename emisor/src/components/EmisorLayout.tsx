import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { Header } from './Header'
import { useToast } from './ui/use-toast';

export default function EmisorLayout() {
    const [isStreaming, setIsStreaming] = useState(false);
    const [isAuthCheckComplete, setIsAuthCheckComplete] = useState(false);
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { toast } = useToast();

    useEffect(() => {
        const token = localStorage.getItem('emisor_token');
        if (!token && pathname !== '/login') {
            navigate('/login');
        } else {
            setIsAuthCheckComplete(true);
        }
    }, [pathname, navigate]);

    const handleStreamToggle = () => {
        setIsStreaming(!isStreaming);
        toast({
            title: isStreaming ? 'Transmisión detenida' : 'Transmisión iniciada',
            description: isStreaming ? 'Has detenido la transmisión en vivo.' : 'Has iniciado la transmisión en vivo.',
        })
    };
    
    const handleLogout = () => {
        localStorage.removeItem('emisor_token');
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
            <div className="flex items-center justify-center h-screen">
                <p>Verificando autenticación...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen min-h-[100dvh] bg-background">
            <Header 
                isStreaming={isStreaming}
                onStreamToggle={handleStreamToggle}
                onLogout={handleLogout}
            />
            <main className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 bg-gray-100 dark:bg-gray-900">
                <Outlet />
            </main>
        </div>
    )
}
