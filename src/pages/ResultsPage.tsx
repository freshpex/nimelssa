import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useVoting } from '../context/VotingContext';

const ResultsPage = () => {
  const { fetchPositions, positions, positionsLoading, fetchCandidates, connectionState, retryAttempts } = useVoting();
  const [selectedPositionId, setSelectedPositionId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    fetchPositions();
  }, [fetchPositions]);
  
  useEffect(() => {
    if (positions.length > 0 && !selectedPositionId) {
      setSelectedPositionId(positions[0].id);
    }
  }, [positions, selectedPositionId]);
  
  useEffect(() => {
    const fetchCandidatesForPosition = async () => {
      if (!selectedPositionId) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // First try to use the VotingContext candidates if available
        await fetchCandidates(selectedPositionId);
        
        // If we're offline or have connection issues, show appropriate message
        if (connectionState === 'offline') {
          setError('You are currently offline. Showing cached data.');
        } else if (connectionState === 'reconnecting') {
          setError(`Reconnecting... (Attempt ${retryAttempts})`);
        }
        
        // For now, we'll use the API endpoint as fallback
        try {
          const response = await fetch(`/api/candidates?positionId=${selectedPositionId}`);
          if (response.ok) {
            const { data } = await response.json();
            setCandidates(data || []);
            setError(null);
          } else {
            throw new Error(`API responded with status ${response.status}`);
          }
        } catch (apiError) {
          console.error('API error fetching candidates:', apiError);
          // Use mock data as fallback
          setCandidates([
            { id: '1', name: 'John Doe', votes: 145, image_url: null },
            { id: '2', name: 'Jane Smith', votes: 120, image_url: null },
            { id: '3', name: 'Alex Johnson', votes: 98, image_url: null },
            { id: '4', name: 'Sarah Williams', votes: 76, image_url: null },
          ]);
          
          if (connectionState === 'online') {
            setError('Unable to load current results. Showing sample data.');
          }
        }
      } catch (error) {
        console.error('Error fetching candidates:', error);
        setError('Failed to load candidates. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCandidatesForPosition();
  }, [selectedPositionId, fetchCandidates, connectionState, retryAttempts]);
  
  const handlePositionChange = (positionId: string) => {
    setSelectedPositionId(positionId);
  };

  // Find the max votes to calculate percentages
  const maxVotes = Math.max(...candidates.map(c => c.votes), 1);
  
  const selectedPosition = positions.find(p => p.id === selectedPositionId);
  
  // Show connection status if there are issues
  const showConnectionStatus = connectionState !== 'online' || error;
  
  if (positionsLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner 
          size="lg" 
          variant="pulse" 
          text="Loading results..." 
          className="text-center" 
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-accent">Election Results</h1>
        <p className="text-gray-600 mt-2">
          View the current standings for each position or award category.
        </p>
        
        {/* Connection Status Banner */}
        {showConnectionStatus && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 p-3 rounded-md text-sm ${
              connectionState === 'offline' 
                ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                : connectionState === 'reconnecting'
                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                : error
                ? 'bg-orange-100 text-orange-800 border border-orange-200'
                : ''
            }`}
          >
            {connectionState === 'offline' && '🔌 You are offline. Showing cached results.'}
            {connectionState === 'reconnecting' && `🔄 Reconnecting... (Attempt ${retryAttempts})`}
            {error && connectionState === 'online' && `⚠️ ${error}`}
          </motion.div>
        )}
      </motion.div>
      
      {positions.length === 0 ? (
        <Card variant="bordered" className="p-8 text-center">
          <h3 className="text-xl font-semibold mb-2">No Results Available</h3>
          <p className="text-gray-600">There are currently no positions or results to display.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-1">
            <Card variant="bordered" className="sticky top-24">
              <h3 className="text-lg font-semibold mb-4 text-accent">Positions</h3>
              <nav className="flex flex-col gap-2">
                {positions.map((position) => (
                  <button
                    key={position.id}
                    onClick={() => handlePositionChange(position.id)}
                    className={`text-left px-3 py-2 rounded-md transition-colors ${
                      selectedPositionId === position.id
                        ? 'bg-primary text-white'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    {position.title}
                  </button>
                ))}
              </nav>
            </Card>
          </div>
          
          <div className="md:col-span-3">
            <Card variant="elevated">
              <div className="mb-4 border-b pb-4">
                <h2 className="text-2xl font-bold text-primary">
                  {selectedPosition ? selectedPosition.title : 'Select a Position'}
                </h2>
                <p className="text-gray-600 mt-1">
                  {selectedPosition ? selectedPosition.description : ''}
                </p>
              </div>
                {loading ? (
                <div className="flex justify-center py-12">
                  <LoadingSpinner 
                    size="md" 
                    variant="dots" 
                    text="Loading candidates..." 
                  />
                </div>
              ) : (
                <div className="space-y-6">
                  {candidates.length === 0 ? (
                    <p className="text-center py-8 text-gray-600">No candidates found for this position.</p>
                  ) : (
                    candidates
                      .sort((a, b) => b.votes - a.votes)
                      .map((candidate, index) => {
                        const percentage = Math.round((candidate.votes / maxVotes) * 100);
                        const isLeading = index === 0 && candidates.length > 1;
                        
                        return (
                          <motion.div 
                            key={candidate.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative"
                          >
                            {isLeading && (
                              <span className="absolute -top-2 -right-2 bg-yellow-400 text-xs px-2 py-1 rounded-full font-bold">
                                LEADING
                              </span>
                            )}                            <div className="flex items-center mb-3">
                              {candidate.image_url ? (
                                <div className="w-14 h-14 rounded-full overflow-hidden mr-4 border-2 border-white shadow-md">
                                  <img 
                                    src={candidate.image_url} 
                                    alt={candidate.name}
                                    className="w-full h-full object-cover" 
                                  />
                                </div>
                              ) : (
                                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center mr-4 border-2 border-white shadow-md">
                                  <span className="text-xl font-bold text-gray-500">
                                    {candidate.name.charAt(0)}
                                  </span>
                                </div>
                              )}
                              <div className="flex-grow">
                                <p className={`font-semibold text-lg ${index === 0 ? 'text-primary' : ''}`}>
                                  {candidate.name}
                                </p>
                                <p className="text-sm text-gray-600">{candidate.votes} vote{candidate.votes !== 1 ? 's' : ''}</p>
                              </div>
                              <div className="ml-auto">
                                <span className={`font-bold text-lg ${index === 0 ? 'text-primary' : 'text-accent'}`}>
                                  {percentage}%
                                </span>
                              </div>
                            </div>
                              <div className="h-6 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ 
                                  type: "spring", 
                                  duration: 1.5, 
                                  delay: index * 0.2,
                                  bounce: 0.2
                                }}
                                className={`h-full ${
                                  index === 0 
                                    ? 'bg-gradient-to-r from-primary to-primary-light' 
                                    : 'bg-gradient-to-r from-accent to-accent/70'
                                }`}
                                style={{
                                  backgroundSize: '30px 30px',
                                  backgroundImage: index === 0 
                                    ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.15) 50%, rgba(255, 255, 255, 0.15) 75%, transparent 75%, transparent)'
                                    : 'none'
                                }}
                              >
                                <motion.div 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ delay: index * 0.2 + 0.5 }}
                                  className="h-full w-full flex items-center pl-3"
                                >
                                  {percentage > 15 && (
                                    <span className="text-xs font-bold text-white drop-shadow-md">
                                      {candidate.votes} vote{candidate.votes !== 1 ? 's' : ''}
                                    </span>
                                  )}
                                </motion.div>
                              </motion.div>
                            </div>
                          </motion.div>
                        );
                      })
                  )}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsPage;
