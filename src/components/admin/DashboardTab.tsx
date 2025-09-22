import { motion } from 'framer-motion';
import { FaUsers, FaTrophy, FaChartBar } from 'react-icons/fa';
import Card from '../ui/Card';
import Button from '../ui/Button';

type Transaction = {
  id: string;
  candidate: string;
  votes: number;
  amount: number;
  date: string;
};

type Candidate = {
  id: string;
  name: string;
  position: string;
  votes: number;
};

type Stats = {
  totalVotes: number;
  totalRevenue: number;
  positionCount: number;
  candidateCount: number;
};

type DashboardTabProps = {
  stats: Stats;
  transactions: Transaction[];
  candidates: Candidate[];
  loading: boolean;
};

const DashboardTab = ({ stats, transactions, candidates }: DashboardTabProps) => {
  // Mock data for fallback display
  const mockTransactions: Transaction[] = [
    { id: '1', candidate: 'John Doe', votes: 3, amount: 300, date: '2023-09-18 14:32' },
    { id: '2', candidate: 'Sarah Williams', votes: 5, amount: 500, date: '2023-09-18 13:45' },
    { id: '3', candidate: 'Jane Smith', votes: 2, amount: 200, date: '2023-09-18 12:18' },
  ];

  const mockCandidates: Candidate[] = [
    { id: '1', name: 'John Doe', position: 'President', votes: 145 },
    { id: '2', name: 'Jane Smith', position: 'President', votes: 120 },
    { id: '3', name: 'Alex Johnson', position: 'Vice President', votes: 98 },
    { id: '4', name: 'Sarah Williams', position: 'General Secretary', votes: 76 },
  ];

  const displayTransactions = transactions.length > 0 ? transactions : mockTransactions;
  const displayCandidates = candidates.length > 0 ? candidates : mockCandidates;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stats Cards */}
        <motion.div
          key="total-votes"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, delay: 0.1 }}
        >
          <Card variant="elevated" className="p-4">
            <div className="bg-blue-100 text-blue-600 p-2 rounded-lg inline-block mb-2">
              <FaUsers size={20} />
            </div>
            <h3 className="text-gray-500 text-sm">Total Votes</h3>
            <p className="text-2xl font-semibold mt-1">{stats.totalVotes.toLocaleString()}</p>
          </Card>
        </motion.div>

        <motion.div
          key="total-revenue"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, delay: 0.2 }}
        >
          <Card variant="elevated" className="p-4">
            <div className="bg-green-100 text-green-600 p-2 rounded-lg inline-block mb-2">
              <FaChartBar size={20} />
            </div>
            <h3 className="text-gray-500 text-sm">Total Revenue</h3>
            <p className="text-2xl font-semibold mt-1">₦{stats.totalRevenue.toLocaleString()}</p>
          </Card>
        </motion.div>

        <motion.div
          key="positions"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, delay: 0.3 }}
        >
          <Card variant="elevated" className="p-4">
            <div className="bg-purple-100 text-purple-600 p-2 rounded-lg inline-block mb-2">
              <FaTrophy size={20} />
            </div>
            <h3 className="text-gray-500 text-sm">Positions</h3>
            <p className="text-2xl font-semibold mt-1">{stats.positionCount}</p>
          </Card>
        </motion.div>

        <motion.div
          key="candidates"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, delay: 0.4 }}
        >
          <Card variant="elevated" className="p-4">
            <div className="bg-orange-100 text-orange-600 p-2 rounded-lg inline-block mb-2">
              <FaUsers size={20} />
            </div>
            <h3 className="text-gray-500 text-sm">Candidates</h3>
            <p className="text-2xl font-semibold mt-1">{stats.candidateCount}</p>
          </Card>
        </motion.div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <Card variant="elevated">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Recent Transactions</h3>
            <Button variant="ghost" size="sm">View All</Button>
          </div>
          
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidate</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Votes</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {displayTransactions.slice(0, 3).map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-4 py-3 whitespace-nowrap">{tx.candidate}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{tx.votes}</td>
                    <td className="px-4 py-3 whitespace-nowrap">₦{tx.amount}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{tx.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {displayTransactions.slice(0, 3).map((tx) => (
              <div key={tx.id} className="border rounded-lg p-3">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-medium">{tx.candidate}</h4>
                  <span className="bg-primary/10 text-primary px-2 py-1 rounded text-sm">₦{tx.amount}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">{tx.votes} votes</span>
                  <span className="text-gray-500">{tx.date}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
        
        {/* Top Candidates */}
        <Card variant="elevated">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Top Candidates</h3>
            <Button variant="ghost" size="sm">View All</Button>
          </div>
          
          {displayCandidates.slice(0, 4).map((candidate) => (
            <div key={candidate.id} className="flex items-center justify-between py-3">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                  <span className="font-bold text-gray-400">
                    {candidate.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{candidate.name}</p>
                  <p className="text-xs text-gray-500">{candidate.position}</p>
                </div>
              </div>
              <div>
                <span className="px-2 py-1 rounded-full bg-primary/10 text-primary text-sm">
                  {candidate.votes} votes
                </span>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

export default DashboardTab;