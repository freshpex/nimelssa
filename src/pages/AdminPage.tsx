import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUsers, FaTrophy, FaChartBar, FaCog } from 'react-icons/fa';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import DashboardTab from '../components/admin/DashboardTab';
import PositionsTab from '../components/admin/PositionsTab';
import CandidatesTab from '../components/admin/CandidatesTab';
import TransactionsTab from '../components/admin/TransactionsTab';
import SettingsTab from '../components/admin/SettingsTab';

type AdminTab = 'dashboard' | 'positions' | 'candidates' | 'transactions' | 'settings';

const AdminPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [, setLoadingAction] = useState<string | null>(null);
  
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
  const [settings, setSettings] = useState({
    votePrice: 100,
    enableVoting: true,
    showResults: true,
  });
    // Function to load admin data
  const loadAdminData = async (showLoadingIndicator = true) => {
    if (showLoadingIndicator) {
      setIsLoading(true);
    }
    
    try {
      console.log('Loading admin dashboard data...');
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
        console.log(`Loaded ${positionsResponse.data.length} positions`);
        setPositions(positionsResponse.data);
      } else {
        console.warn('Failed to load positions data');
        setPositions([]);
      }
      
      // Handle candidates data
      if (candidatesResponse.data) {
        console.log(`Loaded ${candidatesResponse.data.length} candidates`);
        // Enrich candidates with position title for UI consistency even if join isn't returned
        const positionsMap = new Map(
          (positionsResponse.data || []).map((p: any) => [p.id, p])
        );
        const enriched = candidatesResponse.data.map((c: any) => ({
          ...c,
          positions: c.positions ?? (positionsMap.get(c.position_id)
            ? { title: positionsMap.get(c.position_id).title }
            : { title: 'Unknown Position' }) // Provide fallback
        }));
        setCandidates(enriched);
      } else {
        console.warn('Failed to load candidates data');
        setCandidates([]);
      }
      
      // Handle votes/transactions data
      if (votesResponse.data) {
        console.log(`Loaded ${votesResponse.data.length} transactions`);
        setTransactions(votesResponse.data);
      } else {
        console.warn('Failed to load votes data');
        setTransactions([]);
      }
      
      // Handle stats data
      if (statsResponse.data) {
        setStats(statsResponse.data);
      } else {
        console.warn('Failed to load stats data');
        setStats({
          totalVotes: 0,
          totalRevenue: 0,
          positionCount: 0,
          candidateCount: 0
        });
      }
      
      // Handle settings data
      if (settingsResponse.data) {
        setSettings({
          votePrice: settingsResponse.data.vote_price,
          enableVoting: settingsResponse.data.enable_voting,
          showResults: settingsResponse.data.show_results
        });
      }
      
      console.log('Admin dashboard data loaded successfully');
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      if (showLoadingIndicator) {
        setIsLoading(false);
      }
    }
  };
  
  // Load data when component mounts
  useEffect(() => {
    loadAdminData();
    
    // Set up visibility change listener to refresh data when user returns to the tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log('Admin page became visible, refreshing data...');
        loadAdminData(false); // Don't show loading indicator for visibility-triggered refresh
      }
    };
    
    // Set up focus listener for when user returns to the window
    const handleFocus = () => {
      console.log('Window regained focus, checking if admin data refresh needed');
      loadAdminData(false); // Don't show loading indicator for focus-triggered refresh
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);
  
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
  // Add state to track loading time
  const [loadingDuration, setLoadingDuration] = useState(0);

  // Update loading duration every second
  useEffect(() => {
    let interval: number | null = null;
    if (isLoading) {
      const startTime = Date.now();
      interval = window.setInterval(() => {
        setLoadingDuration(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
        <LoadingSpinner 
          size="lg" 
          variant="pulse" 
          text="Loading admin dashboard..." 
          className="text-center" 
        />
        
        {loadingDuration > 5 && (
          <div className="text-center mt-6">
            <p className="text-gray-600 mb-2">
              This is taking longer than expected.
            </p>
            <p className="text-gray-500 text-sm">
              {loadingDuration > 15 ? (
                <>
                  There might be an issue with the connection. 
                  <button 
                    onClick={() => window.location.reload()}
                    className="text-primary underline ml-1"
                  >
                    Try refreshing the page
                  </button>
                </>
              ) : (
                "Please wait while we load your data..."
              )}
            </p>
          </div>
        )}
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
                <DashboardTab
                  stats={stats}
                  transactions={transactions}
                  candidates={candidates}
                  loading={isLoading}
                />
              )}

              {/* Positions Tab */}
              {activeTab === 'positions' && (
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
              )}

              {/* Candidates Tab */}
              {activeTab === 'candidates' && (
                <CandidatesTab
                  candidates={candidates}
                  positions={positions}
                  loading={isLoading}
                  onAddCandidate={async (candidateData) => {
                    setLoadingAction('Creating candidate...');
                    try {
                      const { createCandidate } = await import('../lib/api');
                      const result = await createCandidate(candidateData);
                      
                      if (result.data) {
                        // Add new candidate to state, enriched with position title
                        setCandidates(prev => {
                          const pos = positions.find(p => p.id === result.data!.position_id);
                          const enriched = { ...result.data!, positions: pos ? { title: pos.title } : undefined };
                          return [enriched, ...prev];
                        });
                        return Promise.resolve();
                      } else {
                        return Promise.reject(result.error);
                      }
                    } catch (error) {
                      console.error('Failed to create candidate:', error);
                      return Promise.reject(error);
                    } finally {
                      setLoadingAction(null);
                    }
                  }}
                  onUpdateCandidate={async (id, candidateData) => {
                    setLoadingAction('Updating candidate...');
                    try {
                      const { updateCandidate } = await import('../lib/api');
                      const result = await updateCandidate(id, candidateData);
                      
                      if (result.data) {
                        // Update candidate in state and enrich with position title
                        setCandidates(prev => {
                          const pos = positions.find(p => p.id === result.data!.position_id);
                          const enriched = { ...result.data!, positions: pos ? { title: pos.title } : undefined };
                          return prev.map(candidate => candidate.id === id ? enriched : candidate);
                        });
                        return Promise.resolve();
                      } else {
                        return Promise.reject(result.error);
                      }
                    } catch (error) {
                      console.error('Failed to update candidate:', error);
                      return Promise.reject(error);
                    } finally {
                      setLoadingAction(null);
                    }
                  }}
                  onDeleteCandidate={async (id) => {
                    setLoadingAction('Deleting candidate...');
                    try {
                      const { deleteCandidate } = await import('../lib/api');
                      const result = await deleteCandidate(id);
                      
                      if (result.success) {
                        // Remove candidate from state
                        setCandidates(prev => prev.filter(candidate => candidate.id !== id));
                        return Promise.resolve();
                      } else {
                        return Promise.reject(result.error);
                      }
                    } catch (error) {
                      console.error('Failed to delete candidate:', error);
                      return Promise.reject(error);
                    } finally {
                      setLoadingAction(null);
                    }
                  }}
                />
              )}

              {/* Transactions Tab */}
              {activeTab === 'transactions' && (
                <TransactionsTab
                  transactions={transactions}
                  loading={isLoading}
                />
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <SettingsTab
                  settings={settings}
                  loading={isLoading}
                  onUpdateSettings={async (settingsData) => {
                    setLoadingAction('Saving settings...');
                    try {
                      const { updateSettings } = await import('../lib/api');
                      const result = await updateSettings(settingsData);
                      
                      if (result.error) {
                        throw result.error;
                      }
                      
                      // Update local settings state
                      setSettings(prev => ({
                        ...prev,
                        votePrice: settingsData.vote_price ?? prev.votePrice,
                        enableVoting: settingsData.enable_voting ?? prev.enableVoting,
                        showResults: settingsData.show_results ?? prev.showResults,
                      }));
                      
                      return Promise.resolve();
                    } catch (error) {
                      console.error('Error saving settings:', error);
                      return Promise.reject(error);
                    } finally {
                      setLoadingAction(null);
                    }
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
