import { useState, useEffect } from 'react';
import type { FilterParams } from '../lib/types';

interface FiltersProps {
  onFiltersChange: (filters: FilterParams) => void;
}

export default function Filters({ onFiltersChange }: FiltersProps) {
  const [recipient, setRecipient] = useState('');
  const [after, setAfter] = useState('');
  const [before, setBefore] = useState('');

  // Debounce recipient input
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltersChange({
        recipient: recipient.trim() || undefined,
        after: after || undefined,
        before: before || undefined,
      });
    }, recipient ? 300 : 0); // Only debounce if there's input

    return () => clearTimeout(timer);
  }, [recipient, after, before, onFiltersChange]);

  const clearFilters = () => {
    setRecipient('');
    setAfter('');
    setBefore('');
  };

  const hasActiveFilters = recipient || after || before;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-gray-500 hover:text-primary-600 transition-colors duration-200 underline hover:no-underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <label htmlFor="recipient" className="block text-sm font-medium text-gray-700">
            Recipient
          </label>
          <input
            type="text"
            id="recipient"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="Search by recipient name..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 text-gray-800 placeholder-gray-400"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="after" className="block text-sm font-medium text-gray-700">
            After Date
          </label>
          <input
            type="date"
            id="after"
            value={after}
            onChange={(e) => setAfter(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 text-gray-800"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="before" className="block text-sm font-medium text-gray-700">
            Before Date
          </label>
          <input
            type="date"
            id="before"
            value={before}
            onChange={(e) => setBefore(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 text-gray-800"
          />
        </div>
      </div>
    </div>
  );
}
