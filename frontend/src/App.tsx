import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import Filters from './components/Filters';
import PaymentsTable from './components/PaymentsTable';
import TotalBar from './components/TotalBar';
import type { FilterParams } from './lib/types';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const [filters, setFilters] = useState<FilterParams>({});

  const handleFiltersChange = (newFilters: FilterParams) => {
    setFilters(newFilters);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12">
          {/* Header Section */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-3">Payments Dashboard</h1>
          </div>

          {/* Main Content Card */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            {/* Filters Section */}
            <div className="px-8 py-6 border-b border-gray-100 bg-gray-50">
              <Filters onFiltersChange={handleFiltersChange} />
            </div>
            
            {/* Table Section */}
            <div className="px-8 py-6">
              <PaymentsTable filters={filters} />
            </div>
            
            {/* Total Bar Section */}
            <div className="px-8 py-6 border-t border-gray-100 bg-secondary-50">
              <TotalBar filters={filters} />
            </div>
          </div>
        </div>
      </div>
    </QueryClientProvider>
  );
}

export default App;