'use client'

import { ColumnDef } from '@tanstack/react-table'
import { MoreHorizontal, ArrowUpDown } from 'lucide-react'
import { Button } from '../../components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu'
import { Switch } from '../../components/ui/switch'
import { Badge } from '../../components/ui/badge'
import { Event } from '../../types'
import { format } from 'date-fns'

type ColumnsProps = {
  onEdit: (event: Event) => void;
  onDelete: (eventId: number) => void;
  onToggleActive: (eventId: number, currentStatus: boolean) => void;
};

export const columns = ({ onEdit, onDelete, onToggleActive }: ColumnsProps): ColumnDef<Event>[] => [
  {
    accessorKey: 'nombre',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Nombre
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: 'fechaInicio',
    header: 'Fecha Inicio',
    cell: ({ row }) => {
        const date = row.getValue('fechaInicio') as string | null;
        return date ? format(new Date(date), 'dd/MM/yyyy') : 'N/A';
    }
  },
  {
    accessorKey: 'fechaFin',
    header: 'Fecha Fin',
     cell: ({ row }) => {
        const date = row.getValue('fechaFin') as string | null;
        return date ? format(new Date(date), 'dd/MM/yyyy') : 'N/A';
    }
  },
  {
    accessorKey: 'activo',
    header: 'Activo',
    cell: ({ row }) => {
      const event = row.original;
      return (
        <div className="flex items-center space-x-2">
            <Switch
                id={`active-switch-${event.id}`}
                checked={event.activo}
                onCheckedChange={() => onToggleActive(event.id, event.activo)}
            />
            <Badge variant={event.activo ? 'default' : 'secondary'}>
                {event.activo ? 'Sí' : 'No'}
            </Badge>
        </div>
      )
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const event = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Abrir menú</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onEdit(event)}>
              Editar
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600" onClick={() => onDelete(event.id)}>
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
