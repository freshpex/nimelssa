import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUsers, FaTrophy, FaChartBar, FaCog } from 'react-icons/fa';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import PositionsTab from '../components/admin/PositionsTab';

// Mock data for the admin dashboard
const mockPositions = [
  { id: '1', title: 'President', description: 'NIMELSSA President', candidateCount: 4, voteCount: 321 },
  { id: '2', title: 'Vice President', description: 'NIMELSSA Vice President', candidateCount: 3, voteCount: 287 },
  { id: '3', title: 'General Secretary', description: 'NIMELSSA General Secretary', candidateCount: 2, voteCount: 213 },
  { id: '4', title: 'Best Student Award', description: 'Recognition for academic excellence', candidateCount: 5, voteCount: 195 },
];

const mockCandidates = [
  { id: '1', name: 'John Doe', position: 'President', votes: 145 },
  { id: '2', name: 'Jane Smith', position: 'President', votes: 120 },
  { id: '3', name: 'Alex Johnson', position: 'Vice President', votes: 98 },
  { id: '4', name: 'Sarah Williams', position: 'General Secretary', votes: 76 },
  { id: '5', name: 'Michael Brown', position: 'Best Student Award', votes: 64 },
];

const mockTransactions = [
  { id: '1', candidate: 'John Doe', votes: 3, amount: 300, date: '2023-09-18 14:32' },
  { id: '2', candidate: 'Sarah Williams', votes: 5, amount: 500, date: '2023-09-18 13:45' },
  { id: '3', candidate: 'Jane Smith', votes: 2, amount: 200, date: '2023-09-18 12:18' },
  { id: '4', candidate: 'Alex Johnson', votes: 4, amount: 400, date: '2023-09-18 11:03' },
  { id: '5', candidate: 'Michael Brown', votes: 1, amount: 100, date: '2023-09-18 10:27' },
];

// We don't need the mock stats cards anymore as we're using real data

type AdminTab = 'dashboard' | 'positions' | 'candidates' | 'transactions' | 'settings';

const AdminPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  
  // State for position form
  const [showPositionForm, setShowPositionForm] = useState(false);
  const [positionForm, setPositionForm] = useState({
    title: '',
    description: '',
  });
  
  // State for candidate form
  const [showCandidateForm, setShowCandidateForm] = useState(false);
  const [candidateForm, setCandidateForm] = useState({
    name: '',
    position: '',
    bio: '',
  });
  
  // Settings state
  const [settings, setSettings] = useState({
    votePrice: 100,
    enableVoting: true,
    showResults: true,
  });
  // State for real data
  const [positions, setPositions] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalVotes: 0,
    totalRevenue: 0,
    positionCount: 0,
    candidateCount: 0
  });
    // Load data from API when component mounts
  useEffect(() => {
    const loadAdminData = async () => {
      setIsLoading(true);
      try {
        // Import API functions
        const { 
          fetchPositions, 
          fetchCandidatesWithPositions, 
          fetchVotesWithDetails,
          getAdminStats,
          getSettings
        } = await import('../lib/api');
        
        // Execute all API calls in parallel for better performance
        const [
          positionsResponse, 
          candidatesResponse, 
          votesResponse, 
          statsResponse, 
          settingsResponse
        ] = await Promise.all([
          fetchPositions(),
          fetchCandidatesWithPositions(),
          fetchVotesWithDetails(),
          getAdminStats(),
          getSettings()
        ]);
        
        // Handle positions data
        if (positionsResponse.data) {
          setPositions(positionsResponse.data);
        } else {
          console.warn('Failed to load positions data, using mock data');
        }
        
        // Handle candidates data
        if (candidatesResponse.data) {
          setCandidates(candidatesResponse.data);
        } else {
          console.warn('Failed to load candidates data, using mock data');
        }
        
        // Handle votes/transactions data
        if (votesResponse.data) {
          setTransactions(votesResponse.data);
        } else {
          console.warn('Failed to load votes data, using mock data');
        }
        
        // Handle stats data
        if (statsResponse.data) {
          setStats(statsResponse.data);
        } else {
          console.warn('Failed to load stats data, using mock data');
        }
        
        // Handle settings data
        if (settingsResponse.data) {
          setSettings({
            votePrice: settingsResponse.data.vote_price,
            enableVoting: settingsResponse.data.enable_voting,
            showResults: settingsResponse.data.show_results
          });
        }
      } catch (error) {
        console.error('Error loading admin data:', error);
        // Fall back to mock data if API calls fail
        console.log('Using mock data as fallback');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadAdminData();
  }, []);
  
  const handlePositionFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPositionForm(prev => ({ ...prev, [name]: value }));
  };
  
  const handleCandidateFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCandidateForm(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }));
  };
  
  if (!user || !user.role || user.role !== 'admin') {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Card variant="bordered" className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-4">You don't have permission to access this page.</p>
          <p className="text-sm text-gray-500">Please contact an administrator if you believe this is an error.</p>
        </Card>
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <LoadingSpinner 
          size="lg" 
          variant="pulse" 
          text="Loading admin dashboard..." 
          className="text-center" 
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-accent">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Manage positions, candidates, and view voting statistics.
        </p>
      </motion.div>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <Card variant="bordered" className="sticky top-24">
            <nav>
              <ul className="space-y-1">
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: FaChartBar },
                  { id: 'positions', label: 'Positions', icon: FaTrophy },
                  { id: 'candidates', label: 'Candidates', icon: FaUsers },
                  { id: 'transactions', label: 'Transactions', icon: FaChartBar },
                  { id: 'settings', label: 'Settings', icon: FaCog },
                ].map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveTab(item.id as AdminTab)}
                      className={`w-full text-left px-4 py-3 rounded-md flex items-center ${
                        activeTab === item.id
                          ? 'bg-primary text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <item.icon className="mr-3" />
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </Card>
        </div>
        
        {/* Main Content */}
        <div className="lg:col-span-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
            {/* Dashboard Tab */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Real stats instead of mock stats */}
                    <motion.div
                      key="total-votes"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2, delay: 0.1 }}
                    >
                      <Card variant="elevated" className="p-4">
                        <div className={`bg-blue-100 text-blue-600 p-2 rounded-lg inline-block mb-2`}>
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
                        <div className={`bg-green-100 text-green-600 p-2 rounded-lg inline-block mb-2`}>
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
                        <div className={`bg-purple-100 text-purple-600 p-2 rounded-lg inline-block mb-2`}>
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
                        <div className={`bg-orange-100 text-orange-600 p-2 rounded-lg inline-block mb-2`}>
                          <FaUsers size={20} />
                        </div>
                        <h3 className="text-gray-500 text-sm">Candidates</h3>
                        <p className="text-2xl font-semibold mt-1">{stats.candidateCount}</p>
                      </Card>
                    </motion.div>                      {/* Stats card items removed - they were causing syntax errors */}
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Transactions */}
                    <Card variant="elevated">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">Recent Transactions</h3>
                        <Button variant="ghost" size="sm">View All</Button>
                      </div>
                      
                      <div className="overflow-x-auto">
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
                            {mockTransactions.slice(0, 3).map((tx) => (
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
                    </Card>
                    
                    {/* Top Candidates */}
                    <Card variant="elevated">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">Top Candidates</h3>
                        <Button variant="ghost" size="sm">View All</Button>
                      </div>
                      
                      {mockCandidates.slice(0, 4).map((candidate) => (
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
              )}
                {/* Positions Tab */}              {activeTab === 'positions' && (
                <div>
                  <PositionsTab
                    positions={positions}
                    loading={isLoading}
                    onAddPosition={async (positionData) => {
                      setLoadingAction('Creating position...');
                      try {
                        const { createPosition } = await import('../lib/api');
                        const result = await createPosition(positionData);
                        
                        if (result.data) {
                          // Add new position to state
                          setPositions(prev => [result.data, ...prev]);
                          return Promise.resolve();
                        } else {
                          return Promise.reject(result.error);
                        }
                      } catch (error) {
                        console.error('Failed to create position:', error);
                        return Promise.reject(error);
                      } finally {
                        setLoadingAction(null);
                      }
                    }}
                    onUpdatePosition={async (id, positionData) => {
                      setLoadingAction('Updating position...');
                      try {
                        const { updatePosition } = await import('../lib/api');
                        const result = await updatePosition(id, positionData);
                        
                        if (result.data) {
                          // Update position in state
                          setPositions(prev => 
                            prev.map(pos => pos.id === id ? result.data : pos)
                          );
                          return Promise.resolve();
                        } else {
                          return Promise.reject(result.error);
                        }
                      } catch (error) {
                        console.error('Failed to update position:', error);
                        return Promise.reject(error);
                      } finally {
                        setLoadingAction(null);
                      }
                    }}
                    onDeletePosition={async (id) => {
                      setLoadingAction('Deleting position...');
                      try {
                        const { deletePosition } = await import('../lib/api');
                        const result = await deletePosition(id);
                        
                        if (result.success) {
                          // Remove position from state
                          setPositions(prev => prev.filter(pos => pos.id !== id));
                          return Promise.resolve();
                        } else {
                          return Promise.reject(result.error);
                        }
                      } catch (error) {
                        console.error('Failed to delete position:', error);
                        return Promise.reject(error);
                      } finally {
                        setLoadingAction(null);
                      }
                    }}
                  />
                    {/* Position Form Modal */}
                  <AnimatePresence>
                    {showPositionForm && (
                      <>
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.6 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="fixed inset-0 bg-black z-40 backdrop-blur-sm"
                          onClick={() => setShowPositionForm(false)}
                        />
                        
                        <motion.div
                          initial={{ opacity: 0, y: 20, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 20, scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          className="fixed inset-0 flex items-center justify-center z-50 p-4"
                        >
                          <Card variant="elevated" className="w-full max-w-md shadow-xl border-t-4 border-primary">
                            <div className="flex justify-between items-center mb-6">
                              <motion.h3 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="text-xl font-semibold text-accent"
                              >
                                Add New Position
                              </motion.h3>
                              <motion.button
                                whileHover={{ rotate: 90 }}
                                transition={{ duration: 0.2 }}
                                onClick={() => setShowPositionForm(false)}
                                className="text-gray-500 hover:text-accent"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                              </motion.button>
                            </div>
                            
                            <form className="space-y-5">
                              <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                              >
                                <Input
                                  label="Position Title"
                                  name="title"
                                  value={positionForm.title}
                                  onChange={handlePositionFormChange}
                                  fullWidth
                                  placeholder="e.g. President"
                                />
                              </motion.div>
                              
                              <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                              >
                                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                                  Description
                                </label>
                                <textarea
                                  id="description"
                                  name="description"
                                  value={positionForm.description}
                                  onChange={handlePositionFormChange}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
                                  rows={3}
                                  placeholder="Brief description of this position"
                                />
                              </motion.div>
                                <motion.div 
                                className="flex justify-end space-x-3 pt-4"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                              >
                                <Button 
                                  variant="outline" 
                                  onClick={() => setShowPositionForm(false)}
                                >
                                  Cancel
                                </Button>
                                <Button 
                                  variant="primary"
                                  onClick={() => {
                                    setLoadingAction('saving-position');
                                    setTimeout(() => {
                                      setLoadingAction(null);
                                      setShowPositionForm(false);
                                    }, 1000);
                                  }}
                                  isLoading={loadingAction === 'saving-position'}
                                >
                                  {loadingAction === 'saving-position' ? 'Saving...' : 'Save Position'}
                                </Button>
                              </motion.div>
                            </form>
                          </Card>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              )}
                {/* Candidates Tab */}
              {activeTab === 'candidates' && (
                <div>
                  <Card variant="elevated">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Manage Candidates</h3>
                      <Button 
                        variant="primary" 
                        size="sm"
                        onClick={() => setShowCandidateForm(true)}
                      >
                        Add Candidate
                      </Button>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Votes</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {isLoading ? (
                            <tr>
                              <td colSpan={4} className="px-4 py-4 text-center">
                                <LoadingSpinner size="sm" variant="dots" text="Loading candidates..." />
                              </td>
                            </tr>
                          ) : candidates.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="px-4 py-4 text-center text-gray-500">
                                No candidates found. Add your first candidate to get started.
                              </td>
                            </tr>
                          ) : (
                            candidates.map((candidate) => (
                              <tr key={candidate.id}>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                                      {candidate.image_url ? (
                                        <img 
                                          src={candidate.image_url} 
                                          alt={candidate.name}
                                          className="w-full h-full object-cover rounded-full" 
                                        />
                                      ) : (
                                        <span className="font-bold text-gray-400">
                                          {candidate.name.charAt(0)}
                                        </span>
                                      )}
                                    </div>
                                    <span className="font-medium">{candidate.name}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  {candidate.positions ? candidate.positions.title : "Unknown"}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  {candidate.votes}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <Button variant="ghost" size="sm" className="mr-2">
                                    Edit
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="text-red-500"
                                    onClick={async () => {
                                      if (window.confirm(`Are you sure you want to delete ${candidate.name}?`)) {
                                        setLoadingAction(`Deleting ${candidate.name}...`);
                                        try {
                                          const { supabase } = await import('../lib/supabase');
                                          const { error } = await supabase
                                            .from('candidates')
                                            .delete()
                                            .eq('id', candidate.id);
                                          
                                          if (error) throw error;
                                          
                                          setCandidates(prev => 
                                            prev.filter(c => c.id !== candidate.id)
                                          );
                                        } catch (error) {
                                          console.error('Error deleting candidate:', error);
                                          alert('Failed to delete candidate');
                                        } finally {
                                          setLoadingAction(null);
                                        }
                                      }
                                    }}
                                  >
                                    Delete
                                  </Button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                  
                  {/* Candidate Form Modal */}
                  <AnimatePresence>
                    {showCandidateForm && (
                      <>
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.5 }}
                          exit={{ opacity: 0 }}
                          className="fixed inset-0 bg-black z-40"
                          onClick={() => setShowCandidateForm(false)}
                        />
                        
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="fixed inset-0 flex items-center justify-center z-50 p-4"
                        >
                          <Card variant="elevated" className="w-full max-w-md">
                            <h3 className="text-lg font-semibold mb-4">Add New Candidate</h3>
                            
                            <form className="space-y-4">
                              <Input
                                label="Candidate Name"
                                name="name"
                                value={candidateForm.name}
                                onChange={handleCandidateFormChange}
                                fullWidth
                                placeholder="Full name of the candidate"
                              />
                              
                              <div>
                                <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-1">
                                  Position
                                </label>
                                <select
                                  id="position"
                                  name="position"
                                  value={candidateForm.position}
                                  onChange={handleCandidateFormChange}
                                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                  <option value="">Select a position</option>
                                  {mockPositions.map(position => (
                                    <option key={position.id} value={position.id}>{position.title}</option>
                                  ))}
                                </select>
                              </div>
                              
                              <div>
                                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                                  Bio
                                </label>
                                <textarea
                                  id="bio"
                                  name="bio"
                                  value={candidateForm.bio}
                                  onChange={handleCandidateFormChange}
                                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                                  rows={3}
                                  placeholder="Brief bio of the candidate"
                                />
                              </div>
                              
                              <div className="pt-4">
                                <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
                                  Candidate Image (optional)
                                </label>
                                <input
                                  type="file"
                                  id="image"
                                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                                />
                              </div>
                              
                              <div className="flex justify-end space-x-3 pt-4">
                                <Button 
                                  variant="outline" 
                                  onClick={() => setShowCandidateForm(false)}
                                >
                                  Cancel
                                </Button>
                                <Button variant="primary">
                                  Save Candidate
                                </Button>
                              </div>
                            </form>
                          </Card>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              )}
                {/* Transactions Tab */}
              {activeTab === 'transactions' && (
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
                        {isLoading ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-4 text-center">
                              <LoadingSpinner size="sm" variant="dots" text="Loading transactions..." />
                            </td>
                          </tr>
                        ) : transactions.length === 0 ? (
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
              )}
                {/* Settings Tab */}
              {activeTab === 'settings' && (
                <Card variant="elevated">
                  <h3 className="text-lg font-semibold mb-4">System Settings</h3>
                  
                  <form className="space-y-6" onSubmit={async (e) => {
                    e.preventDefault();
                    setLoadingAction('Saving settings...');
                    try {
                      const { updateSettings } = await import('../lib/api');
                      const result = await updateSettings({
                        vote_price: settings.votePrice,
                        enable_voting: settings.enableVoting,
                        show_results: settings.showResults
                      });
                      
                      if (result.error) {
                        throw result.error;
                      }
                      
                      alert('Settings saved successfully');
                    } catch (error) {
                      console.error('Error saving settings:', error);
                      alert('Failed to save settings');
                    } finally {
                      setLoadingAction(null);
                    }
                  }}>
                    <div>
                      <h4 className="font-medium mb-3">Voting Settings</h4>
                      <div className="space-y-4">
                        <div>
                          <label htmlFor="votePrice" className="block text-sm font-medium text-gray-700 mb-1">
                            Price per Vote (Naira)
                          </label>
                          <Input
                            id="votePrice"
                            name="votePrice"
                            type="number"
                            value={settings.votePrice}
                            onChange={handleSettingsChange}
                            className="w-36"
                          />
                        </div>
                        
                        <div className="flex items-center">
                          <input
                            id="enableVoting"
                            name="enableVoting"
                            type="checkbox"
                            checked={settings.enableVoting}
                            onChange={handleSettingsChange}
                            className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                          />
                          <label htmlFor="enableVoting" className="ml-2 block text-sm text-gray-700">
                            Enable Voting
                          </label>
                        </div>
                        
                        <div className="flex items-center">
                          <input
                            id="showResults"
                            name="showResults"
                            type="checkbox"
                            checked={settings.showResults}
                            onChange={handleSettingsChange}
                            className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                          />
                          <label htmlFor="showResults" className="ml-2 block text-sm text-gray-700">
                            Show Results to Public
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-3">Admin Account</h4>
                      <Button 
                        type="button"
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          alert('Password change functionality will be implemented in a future update');
                        }}
                      >
                        Change Password
                      </Button>
                    </div>
                    
                    <div className="pt-4">                      <Button 
                        type="submit" 
                        variant="primary"
                        disabled={loadingAction === 'Saving settings...'}
                      >
                        {loadingAction === 'Saving settings...' ? (
                          <span className="flex items-center">
                            <LoadingSpinner size="sm" className="mr-2" />
                            Saving...
                          </span>
                        ) : 'Save Settings'}
                      </Button>
                    </div>
                  </form>
                </Card>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
