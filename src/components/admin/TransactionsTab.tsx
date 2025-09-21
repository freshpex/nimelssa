import Card from '../ui/Card';
import LoadingSpinner from '../ui/LoadingSpinner';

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
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <LoadingSpinner size="lg" variant="dots" text="Loading transactions..." />
      </div>
    );
  }

  return (
    <Card variant="elevated">
      <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
      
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
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-4 text-center text-gray-500">
                  No transactions found. Transactions will appear here when votes are cast.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default TransactionsTab;