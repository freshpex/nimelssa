import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import { useVoting } from '../context/VotingContext';

const ResultsPage = () => {
  const { fetchPositions, positions, positionsLoading } = useVoting();
  const [selectedPositionId, setSelectedPositionId] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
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
      try {
        const { data } = await fetch(`/api/candidates?positionId=${selectedPositionId}`).then(res => res.json());
        setCandidates(data || []);
      } catch (error) {
        console.error('Error fetching candidates:', error);
        // Mock data for demo
        setCandidates([
          { id: '1', name: 'John Doe', votes: 145, image_url: null },
          { id: '2', name: 'Jane Smith', votes: 120, image_url: null },
          { id: '3', name: 'Alex Johnson', votes: 98, image_url: null },
          { id: '4', name: 'Sarah Williams', votes: 76, image_url: null },
        ]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCandidatesForPosition();
  }, [selectedPositionId]);
  
  const handlePositionChange = (positionId: string) => {
    setSelectedPositionId(positionId);
  };

  // Find the max votes to calculate percentages
  const maxVotes = Math.max(...candidates.map(c => c.votes), 1);
  
  const selectedPosition = positions.find(p => p.id === selectedPositionId);
  
  if (positionsLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-pulse-slow text-primary text-2xl">Loading results...</div>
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
                  <div className="animate-pulse-slow text-primary text-xl">Loading candidates...</div>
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
                            )}
                            <div className="flex items-center mb-2">
                              {candidate.image_url ? (
                                <div className="w-10 h-10 rounded-full overflow-hidden mr-3">
                                  <img 
                                    src={candidate.image_url} 
                                    alt={candidate.name}
                                    className="w-full h-full object-cover" 
                                  />
                                </div>
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                                  <span className="font-bold text-gray-400">
                                    {candidate.name.charAt(0)}
                                  </span>
                                </div>
                              )}
                              <div>
                                <p className="font-medium">{candidate.name}</p>
                                <p className="text-sm text-gray-600">{candidate.votes} vote{candidate.votes !== 1 ? 's' : ''}</p>
                              </div>
                              <div className="ml-auto font-bold">
                                {percentage}%
                              </div>
                            </div>
                            
                            <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 1, delay: index * 0.2 }}
                                className={`h-full ${index === 0 ? 'bg-primary' : 'bg-accent/70'}`}
                              />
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
