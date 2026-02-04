import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link, Outlet } from 'react-router-dom'
import { Button } from './ui/button'
import { Home, Users, LogOut, Clapperboard, ListOrdered, CalendarDays, BookOpen, HelpCircle, BarChart3 } from 'lucide-react'
import { cn } from '../lib/utils'
import { useToast } from './ui/use-toast'

export default function AdminLayout() {
    const [isAuthCheckComplete, setIsAuthCheckComplete] = useState(false);
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { toast } = useToast();

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (!token && pathname !== '/login') {
            navigate('/login');
        } else {
            setIsAuthCheckComplete(true);
        }
    }, [pathname, navigate]);
    
    const handleLogout = () => {
        localStorage.removeItem('admin_token');
        toast({
            title: 'Sesión cerrada',
            description: 'Has cerrado sesión exitosamente.',
        });
        navigate('/login');
    };
    
    const navItems = [
        { href: '/', label: 'Dashboard', icon: <Home className="h-4 w-4" /> },
        { href: '/events', label: 'Eventos', icon: <Clapperboard className="h-4 w-4" /> },
        { href: '/stations', label: 'Estaciones', icon: <ListOrdered className="h-4 w-4" /> },
        { href: '/agendas', label: 'Agendas', icon: <CalendarDays className="h-4 w-4" /> },
        { href: '/topics', label: 'Temas', icon: <BookOpen className="h-4 w-4" /> },
        { href: '/questions', label: 'Preguntas', icon: <HelpCircle className="h-4 w-4" /> },
        { href: '/users', label: 'Usuarios', icon: <Users className="h-4 w-4" /> },
        { href: '/speakers', label: 'Speakers', icon: <Users className="h-4 w-4" /> },
        { href: '/surveys', label: 'Encuestas', icon: <BarChart3 className="h-4 w-4" /> },
    ];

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
        <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
            <div className="hidden border-r bg-muted/40 md:block">
                <div className="flex h-full max-h-screen flex-col gap-2">
                    <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                        <Link to="/" className="flex items-center gap-2 font-semibold">
                            <span className="">Panel Admin</span>
                        </Link>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                            {navItems.map(item => (
                                <Link
                                    key={item.href}
                                    to={item.href}
                                    className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary", { 'bg-muted text-primary': pathname === item.href })}
                                >
                                    {item.icon}
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </div>
                    <div className="mt-auto p-4">
                         <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4" />
                            Cerrar sesión
                        </Button>
                    </div>
                </div>
            </div>
            <div className="flex flex-col">
                <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 md:hidden">
                    <div className="flex-1">
                        <span className="font-semibold">Panel Admin</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={handleLogout}>
                        <LogOut className="h-5 w-5" />
                    </Button>
                </header>
                <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
