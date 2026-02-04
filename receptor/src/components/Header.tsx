import { Link, useLocation } from 'react-router-dom'
import { Button } from './ui/button'
import { LogOut, Presentation, Calendar, Users, SquarePen } from 'lucide-react'
import { cn } from '../lib/utils'

interface HeaderProps {
    onLogout: () => void;
    isSurveyActive: boolean;
}

export function Header({ onLogout, isSurveyActive }: HeaderProps) {
  const { pathname } = useLocation()
  const navItems = [
    { href: '/', label: 'Stream', icon: <Presentation className="mr-2 h-4 w-4" /> },
    { href: '/agenda', label: 'Agenda', icon: <Calendar className="mr-2 h-4 w-4" /> },
    { href: '/expositores', label: 'Expositores', icon: <Users className="mr-2 h-4 w-4" /> },
    { href: '/encuesta', label: 'Encuesta', icon: <SquarePen className="mr-2 h-4 w-4" />, disabled: !isSurveyActive },
  ]

  return (
    <header className="flex items-center justify-between p-4 border-b bg-card z-10">
      <div className="flex items-center gap-6">
        <h1 className="text-xl font-bold">Evento</h1>
        <nav className="hidden md:flex items-center gap-4 text-sm font-medium">
          {navItems.map(item => (
            <Link
              key={item.href}
              to={item.disabled ? '#' : item.href}
              className={cn(
                'flex items-center text-muted-foreground transition-colors hover:text-foreground',
                pathname === item.href && 'text-foreground',
                item.disabled && 'pointer-events-none opacity-50'
              )}
              aria-disabled={item.disabled}
              tabIndex={item.disabled ? -1 : undefined}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={onLogout}>
          <LogOut className="h-4 w-4" />
          <span className="sr-only">Cerrar sesión</span>
        </Button>
      </div>
    </header>
  )
}
