'use client'

import { ColumnDef } from '@tanstack/react-table'
import { ArrowUpDown } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { SurveyResponse } from '../../types'
import { format } from 'date-fns'

export const columns = (): ColumnDef<SurveyResponse>[] => [
  {
    accessorKey: 'userNombre',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Usuario
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
     cell: ({ row }) => row.original.userNombre || 'Anónimo'
  },
  {
    accessorKey: 'feedback',
    header: 'Feedback',
    cell: ({ row }) => {
      const feedback = row.getValue('feedback') as string;
      return <div className="max-w-lg truncate">{feedback}</div>
    }
  },
  {
    accessorKey: 'createdAt',
    header: 'Fecha',
    cell: ({ row }) => {
        const date = row.getValue('createdAt') as string | null;
        return date ? format(new Date(date), 'dd/MM/yyyy HH:mm') : 'N/A';
    }
  },
]
