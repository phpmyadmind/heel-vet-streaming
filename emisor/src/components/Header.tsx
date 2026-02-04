import { Link, useLocation } from 'react-router-dom'
import { Button } from './ui/button'
import { Video, Mic, LogOut } from 'lucide-react'
import { cn } from '../lib/utils'

interface HeaderProps {
    isStreaming: boolean;
    onStreamToggle: () => void;
    onLogout: () => void;
}

export function Header({ isStreaming, onStreamToggle, onLogout }: HeaderProps) {
  const { pathname } = useLocation()
  const navItems = [
    { href: '/', label: 'Stream' },
    { href: '/agenda', label: 'Agenda' },
    { href: '/temas', label: 'Temas' },
    { href: '/calificacion', label: 'Calificación' },
  ]

  return (
    <header className="flex items-center justify-between p-4 border-b bg-card z-10">
      <div className="flex items-center gap-6">
        <h1 className="text-xl font-bold">Emisor</h1>
        <nav className="hidden md:flex items-center gap-4 text-sm font-medium">
          {navItems.map(item => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'text-muted-foreground transition-colors hover:text-foreground',
                pathname === item.href && 'text-foreground'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <Button onClick={onStreamToggle} className={`w-48 ${isStreaming ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}`}>
          {isStreaming ? (
            <><Mic className="mr-2 h-4 w-4" /> Detener Transmisión</>
          ) : (
            <><Video className="mr-2 h-4 w-4" /> Iniciar Transmisión</>
          )}
        </Button>
        <Button variant="outline" size="icon" onClick={onLogout}>
          <LogOut className="h-4 w-4" />
          <span className="sr-only">Cerrar sesión</span>
        </Button>
      </div>
    </header>
  )
}
