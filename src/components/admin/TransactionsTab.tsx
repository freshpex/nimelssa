import { useState, useEffect } from 'react';
import Card from '../ui/Card';
import LoadingSpinner from '../ui/LoadingSpinner';
import { FaTable, FaThList } from 'react-icons/fa';

type Transaction = {
  id: string;
  candidate: string;
  position: string;
  votes: number;
  amount: number;
  transactionRef?: string;
  date: string;
  candidateId?: string;
  positionId?: string;
};

type TransactionsTabProps = {
  transactions: Transaction[];
  loading: boolean;
};

const TransactionsTab = ({ transactions, loading }: TransactionsTabProps) => {
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  
  // Detect screen size to set appropriate view
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setViewMode('cards');
      } else {
        setViewMode('table');
      }
    };
    
    // Set initial view mode
    handleResize();
    
    // Update view mode on window resize
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <LoadingSpinner size="lg" variant="dots" text="Loading transactions..." />
      </div>
    );
  }

  const EmptyState = () => (
    <div className="py-8 text-center text-gray-500">
      No transactions found. Transactions will appear here when votes are cast.
    </div>
  );

  return (
    <Card variant="elevated">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Transaction History</h3>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('table')}
            className={`p-2 rounded-md ${viewMode === 'table' 
              ? 'bg-primary text-white' 
              : 'text-gray-600 hover:bg-gray-100'}`}
            aria-label="Table view"
          >
            <FaTable />
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className={`p-2 rounded-md ${viewMode === 'cards' 
              ? 'bg-primary text-white' 
              : 'text-gray-600 hover:bg-gray-100'}`}
            aria-label="Card view"
          >
            <FaThList />
          </button>
        </div>
      </div>
      
      {transactions.length === 0 ? (
        <EmptyState />
      ) : viewMode === 'table' ? (
        // Desktop Table View
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidate</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Votes</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                    {tx.id.substring(0, 8)}...
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{tx.candidate}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{tx.position}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{tx.votes}</td>
                  <td className="px-4 py-3 whitespace-nowrap font-medium">₦{tx.amount}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{tx.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        // Mobile Card View
        <div className="space-y-4">
          {transactions.map((tx) => (
            <div key={tx.id} className="border rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-medium">{tx.candidate}</h4>
                  <p className="text-sm text-gray-500">{tx.position}</p>
                </div>
                <span className="bg-primary/10 text-primary px-2 py-1 rounded text-sm font-medium">₦{tx.amount}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                <div>
                  <p className="text-gray-500">Votes</p>
                  <p className="font-medium">{tx.votes}</p>
                </div>
                <div>
                  <p className="text-gray-500">Date</p>
                  <p className="font-medium">{tx.date}</p>
                </div>
                <div>
                  <p className="text-gray-500">Transaction ID</p>
                  <p className="font-mono text-xs">{tx.id.substring(0, 12)}...</p>
                </div>
                {tx.transactionRef && (
                  <div>
                    <p className="text-gray-500">Payment Ref</p>
                    <p className="font-mono text-xs">{tx.transactionRef}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default TransactionsTab;