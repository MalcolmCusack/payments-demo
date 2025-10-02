import { useQuery } from '@tanstack/react-query';
import type { FilterParams } from '../lib/types';
import { fetchPayments } from '../lib/api';
import { useMemo } from 'react';

interface TotalBarProps {
  filters: FilterParams;
}

export default function TotalBar({ filters }: TotalBarProps) {
  const { data: payments = [] } = useQuery({
    queryKey: ['payments', filters],
    queryFn: () => fetchPayments(filters),
  });

  // Calculate totals by currency
  const totalsByCurrency = useMemo(() => payments?.reduce((acc, payment) => {
    const currency = payment.currency;
    if (!acc[currency]) {
      acc[currency] = 0;
    }
    acc[currency] += payment.amount;
    return acc;
  }, {} as Record<string, number>), [payments]);

  const totalCount = payments ? payments?.length : 0;
  const currencyCount = totalsByCurrency ? Object.keys(totalsByCurrency)?.length : 0;

  if (totalCount === 0) {
    return (
      <div className="text-center text-gray-500 py-4">
        <span className="text-sm font-medium">No payments to display</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-8">
        <div className="flex items-center space-x-3">
          <span className="text-sm font-medium text-gray-600">Total Payments:</span>
          <span className="text-xl font-bold text-gray-800 bg-white px-3 py-1 rounded-lg border border-gray-200">
            {totalCount}
          </span>
        </div>
        
        {currencyCount > 0 && (
          <div className="flex items-center space-x-3">
            <span className="text-sm font-medium text-gray-600">Total Amount:</span>
            <div className="flex flex-wrap gap-2">
              {Object.entries(totalsByCurrency).map(([currency, amount]) => (
                <span
                  key={currency}
                  className="text-lg font-bold text-primary-600 bg-white px-3 py-1 rounded-lg border border-primary-200"
                >
                  {currency} {(amount / 100).toFixed(2)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="text-sm text-gray-500 font-medium">
        {filters && Object.keys(filters)?.length > 0 ? (
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-100 text-primary-700 border border-primary-200">
            Filtered results
          </span>
        ) : (
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
            All payments
          </span>
        )}
      </div>
    </div>
  );
}
