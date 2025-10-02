import { useQuery } from '@tanstack/react-query';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import type { PaymentDTO, FilterParams } from '../lib/types';
import { fetchPayments } from '../lib/api';
import { format } from 'date-fns';

interface PaymentsTableProps {
  filters: FilterParams;
}

const columnHelper = createColumnHelper<PaymentDTO>();

export default function PaymentsTable({ filters }: PaymentsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  
  const { data: payments = [], isLoading, error } = useQuery({
    queryKey: ['payments', filters],
    queryFn: () => fetchPayments(filters),
  });

  const columns = [
    columnHelper.accessor('id', {
      header: 'ID',
      enableSorting: true,
      cell: (info) => (
        <span className="font-mono text-sm text-gray-600">{info.getValue()}</span>
      ),
    }),
    columnHelper.accessor('recipient', {
      header: 'Recipient',
      enableSorting: true,
      cell: (info) => (
        <span className="font-medium text-gray-800">{info.getValue()}</span>
      ),
    }),
    columnHelper.accessor('amount', {
      header: 'Amount',
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const amountA = rowA.original.amount;
        const amountB = rowB.original.amount;
        return amountA - amountB;
      },
      cell: (info) => {
        const amount = info.getValue();
        const currency = info.row.original.currency;
        return (
          <span className="font-semibold text-gray-800">
            {currency} {(amount / 100).toFixed(2)}
          </span>
        );
      },
    }),
    columnHelper.accessor('scheduled_date', {
      header: 'Scheduled Date',
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const dateA = new Date(rowA.original.scheduled_date);
        const dateB = new Date(rowB.original.scheduled_date);
        return dateA.getTime() - dateB.getTime();
      },
      cell: (info) => {
        const date = new Date(info.getValue());
        return (
          <span className="text-gray-700">
            {format(date, 'MMM dd, yyyy')}
          </span>
        );
      },
    }),
    columnHelper.accessor('due_within_24h', {
      header: 'Status',
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const statusA = rowA.original.due_within_24h ? 1 : 0;
        const statusB = rowB.original.due_within_24h ? 1 : 0;
        return statusA - statusB;
      },
      cell: (info) => {
        const isDueSoon = info.getValue();
        return isDueSoon ? (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
            Due Soon
          </span>
        ) : (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
            Scheduled
          </span>
        );
      },
    }),
  ];

  const table = useReactTable({
    data: payments,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
        <span className="ml-4 text-gray-600 font-medium">Loading payments...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <div className="text-red-600 mb-2 font-medium">Failed to load payments</div>
        <div className="text-gray-500 text-sm">
          {error instanceof Error ? error.message : 'Unknown error occurred'}
        </div>
      </div>
    );
  }

  if (!payments || payments?.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-gray-600 mb-2 font-medium">No payments found</div>
        <div className="text-gray-500 text-sm">
          Try adjusting your filters to see more results
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className={`px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider ${
                    header.column.getCanSort() 
                      ? 'cursor-pointer hover:bg-gray-100 select-none' 
                      : ''
                  }`}
                  onClick={header.column.getToggleSortingHandler()}
                >
                  <div className="flex items-center space-x-1">
                    <span>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </span>
                    {header.column.getCanSort() && (
                      <span className="text-gray-400">
                        {{
                          asc: '↑',
                          desc: '↓',
                        }[header.column.getIsSorted() as string] ?? '↕'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className={`hover:bg-gray-50 transition-colors duration-150 ${
                row.original.due_within_24h ? 'border-l-4 border-red-400 border-b-0 bg-red-50/30' : ''
              }`}
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-6 py-5 whitespace-nowrap">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
