import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUsers, FaTrophy, FaChartBar, FaCog } from 'react-icons/fa';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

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

// Stats cards data
const statsCards = [
  {
    title: 'Total Votes',
    value: '1,016',
    icon: FaUsers,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    title: 'Total Revenue',
    value: '₦101,600',
    icon: FaChartBar,
    color: 'bg-green-100 text-green-600',
  },
  {
    title: 'Positions',
    value: '4',
    icon: FaTrophy,
    color: 'bg-purple-100 text-purple-600',
  },
  {
    title: 'Candidates',
    value: '14',
    icon: FaUsers,
    color: 'bg-orange-100 text-orange-600',
  },
];

type AdminTab = 'dashboard' | 'positions' | 'candidates' | 'transactions' | 'settings';

const AdminPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  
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
                    {statsCards.map((stat, index) => (
                      <Card key={index} variant="elevated" className="p-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-gray-500 text-sm">{stat.title}</p>
                            <p className="text-2xl font-bold mt-1">{stat.value}</p>
                          </div>
                          <div className={`p-3 rounded-full ${stat.color}`}>
                            <stat.icon size={24} />
                          </div>
                        </div>
                      </Card>
                    ))}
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
              
              {/* Positions Tab */}
              {activeTab === 'positions' && (
                <div>
                  <Card variant="elevated">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Manage Positions</h3>
                      <Button 
                        variant="primary" 
                        size="sm"
                        onClick={() => setShowPositionForm(true)}
                      >
                        Add Position
                      </Button>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidates</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Votes</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {mockPositions.map((position) => (
                            <tr key={position.id}>
                              <td className="px-4 py-3 whitespace-nowrap font-medium">{position.title}</td>
                              <td className="px-4 py-3">{position.description}</td>
                              <td className="px-4 py-3 whitespace-nowrap">{position.candidateCount}</td>
                              <td className="px-4 py-3 whitespace-nowrap">{position.voteCount}</td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <Button variant="ghost" size="sm" className="mr-2">
                                  Edit
                                </Button>
                                <Button variant="outline" size="sm" className="text-red-500">
                                  Delete
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                  
                  {/* Position Form Modal */}
                  <AnimatePresence>
                    {showPositionForm && (
                      <>
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.5 }}
                          exit={{ opacity: 0 }}
                          className="fixed inset-0 bg-black z-40"
                          onClick={() => setShowPositionForm(false)}
                        />
                        
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="fixed inset-0 flex items-center justify-center z-50 p-4"
                        >
                          <Card variant="elevated" className="w-full max-w-md">
                            <h3 className="text-lg font-semibold mb-4">Add New Position</h3>
                            
                            <form className="space-y-4">
                              <Input
                                label="Position Title"
                                name="title"
                                value={positionForm.title}
                                onChange={handlePositionFormChange}
                                fullWidth
                                placeholder="e.g. President"
                              />
                              
                              <div>
                                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                                  Description
                                </label>
                                <textarea
                                  id="description"
                                  name="description"
                                  value={positionForm.description}
                                  onChange={handlePositionFormChange}
                                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                                  rows={3}
                                  placeholder="Brief description of this position"
                                />
                              </div>
                              
                              <div className="flex justify-end space-x-3 pt-4">
                                <Button 
                                  variant="outline" 
                                  onClick={() => setShowPositionForm(false)}
                                >
                                  Cancel
                                </Button>
                                <Button variant="primary">
                                  Save Position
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
                          {mockCandidates.map((candidate) => (
                            <tr key={candidate.id}>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                                    <span className="font-bold text-gray-400">
                                      {candidate.name.charAt(0)}
                                    </span>
                                  </div>
                                  <span className="font-medium">{candidate.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">{candidate.position}</td>
                              <td className="px-4 py-3 whitespace-nowrap">{candidate.votes}</td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <Button variant="ghost" size="sm" className="mr-2">
                                  Edit
                                </Button>
                                <Button variant="outline" size="sm" className="text-red-500">
                                  Delete
                                </Button>
                              </td>
                            </tr>
                          ))}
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
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Votes</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {mockTransactions.map((tx) => (
                          <tr key={tx.id}>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{tx.id}</td>
                            <td className="px-4 py-3 whitespace-nowrap">{tx.candidate}</td>
                            <td className="px-4 py-3 whitespace-nowrap">{tx.votes}</td>
                            <td className="px-4 py-3 whitespace-nowrap font-medium">₦{tx.amount}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{tx.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
              
              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <Card variant="elevated">
                  <h3 className="text-lg font-semibold mb-4">System Settings</h3>
                  
                  <form className="space-y-6">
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
                      <Button variant="outline" size="sm">
                        Change Password
                      </Button>
                    </div>
                    
                    <div className="pt-4">
                      <Button variant="primary">
                        Save Settings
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
