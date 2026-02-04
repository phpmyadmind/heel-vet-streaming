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
import { Badge } from '../../components/ui/badge'
import { Question, Station } from '../../types'

type ColumnsProps = {
  onEdit: (question: Question) => void;
  onDelete: (questionId: number) => void;
  stations: Station[];
};

export const columns = ({ onEdit, onDelete, stations }: ColumnsProps): ColumnDef<Question>[] => [
  {
    accessorKey: 'texto',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Texto
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
        const text = row.getValue('texto') as string;
        return <div className="truncate max-w-md">{text}</div>
    }
  },
  {
    accessorKey: 'tipo',
    header: 'Tipo',
    cell: ({ row }) => {
        const type = row.getValue('tipo') as string;
        return <Badge variant={type === 'multiple' ? 'secondary' : 'default'}>{type}</Badge>
    }
  },
  {
    accessorKey: 'estacionId',
    header: 'Estación',
    cell: ({ row }) => {
      const stationId = row.getValue('estacionId') as number;
      const station = stations.find(s => s.id === stationId);
      return station ? station.nombre : 'N/A';
    },
  },
   {
    accessorKey: 'opciones',
    header: 'Opciones',
    cell: ({ row }) => {
        const options = row.original.opciones || [];
        return <div className="text-xs text-muted-foreground">{options.join(', ')}</div>
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const question = row.original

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
            <DropdownMenuItem onClick={() => onEdit(question)}>
              Editar
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600" onClick={() => onDelete(question.id)}>
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
