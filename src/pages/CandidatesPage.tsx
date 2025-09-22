import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowLeft, FaPlus, FaMinus, FaVoteYea, FaExclamationTriangle } from 'react-icons/fa';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import { useVoting } from '../context/VotingContext';

const CandidatesPage = () => {
  const { positionId } = useParams<{ positionId: string }>();
  const { 
    candidates, 
    candidatesLoading, 
    selectedPosition, 
    selectedCandidate, 
    voteCount, 
    amountPerVote,
    totalAmount,
    fetchCandidates, 
    fetchPositions,
    selectCandidate, 
    setVoteCount 
  } = useVoting();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const navigate = useNavigate();
  const [fetchAttempts, setFetchAttempts] = useState(0);
  const [fetchError, setFetchError] = useState(false);
  const MAX_FETCH_ATTEMPTS = 3;

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      if (!isMounted) return;
      if (fetchAttempts < MAX_FETCH_ATTEMPTS) {
        try {
          // Add exponential backoff for retries
          if (fetchAttempts > 0) {
            const backoffDelay = Math.min(Math.pow(2, fetchAttempts) * 1000, 8000);
            console.log(`Retrying candidates fetch in ${backoffDelay/1000}s... (Attempt ${fetchAttempts+1}/${MAX_FETCH_ATTEMPTS})`);
            await new Promise(resolve => setTimeout(resolve, backoffDelay));
          }

          if (!selectedPosition) {
            await fetchPositions();
          }
          if (positionId) {
            await fetchCandidates(positionId);
          }
          if (!isMounted) return;
          // Reset on success
          setFetchError(false);
          setFetchAttempts(0);
        } catch (error) {
          if (!isMounted) return;
          console.error("Failed to fetch candidates data:", error);
          setFetchError(true);
          setFetchAttempts(prev => prev + 1);
        }
      }
    };
    loadData();
    return () => {
      isMounted = false;
    };
    // Only re-run when the route positionId changes or we change attempts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [positionId, fetchAttempts]);

  const handleSelectCandidate = (candidate: any) => {
    selectCandidate(candidate === selectedCandidate ? null : candidate);
  };

  const handleIncreaseVotes = () => {
    setVoteCount(voteCount + 1);
  };

  const handleDecreaseVotes = () => {
    if (voteCount > 1) {
      setVoteCount(voteCount - 1);
    }
  };

  const handleProceedToPayment = () => {
    setShowPaymentModal(true);
  };

  const handleMockPayment = () => {
    // In a real app, this would integrate with Interswitch
    // For now, we'll just simulate success and navigate to a success page
    const mockTransactionRef = `TR${Date.now()}`;
    navigate('/vote/success', { 
      state: { 
        candidateName: selectedCandidate?.name,
        voteCount,
        totalAmount,
        transactionRef: mockTransactionRef
      } 
    });
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  // Simplified loading state
  if (candidatesLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner 
          size="lg" 
          variant="spinner" 
          text="Loading candidates..." 
          className="text-center" 
        />
      </div>
    );
  }
  
  // Show error state only if there's an actual error and no candidates
  if (fetchError && candidates.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[60vh] max-w-md mx-auto text-center p-4">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 12 }}
          className="text-yellow-500 text-5xl mb-4"
        >
          <FaExclamationTriangle />
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl font-bold text-gray-800 mb-3"
        >
          Connection Error
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-gray-600 mb-3"
        >
          We're having trouble loading the candidates. This might be due to network issues or the server may be temporarily unavailable.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <Button 
            variant="primary"
            onClick={() => {
              setFetchAttempts(0);
              setFetchError(false);
            }}
          >
            Try Again
          </Button>
          <Link to="/vote">
            <Button variant="secondary">
              Back to Positions
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <Link to="/vote" className="inline-flex items-center text-accent hover:underline mb-4">
          <FaArrowLeft className="mr-2" /> Back to Positions
        </Link>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-4xl font-bold text-accent"
        >
          {selectedPosition?.title || 'Select a Candidate'}
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-gray-600 mt-2"
        >
          {selectedPosition?.description || 'Choose from the available candidates below to cast your vote.'}
        </motion.p>
      </div>

      {candidates.length === 0 ? (
        <EmptyState
          type="candidates"
          action={{
            label: "Return to Positions",
            onClick: () => navigate('/vote')
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="md:col-span-2 grid md:grid-cols-2 gap-6"
          >
            {candidates.map((candidate) => (
              <motion.div key={candidate.id} variants={item}>
                <Card 
                  variant={selectedCandidate?.id === candidate.id ? 'bordered' : 'elevated'}
                  className={`hover:shadow-lg transition-all cursor-pointer border-2 ${
                    selectedCandidate?.id === candidate.id ? 'border-primary' : 'border-transparent'
                  }`}
                  onClick={() => handleSelectCandidate(candidate)}
                >
                  <div className="text-center mb-4">
                    {candidate.image_url ? (
                      <div className="w-24 h-24 mx-auto rounded-full overflow-hidden mb-4">
                        <img 
                          src={candidate.image_url} 
                          alt={candidate.name}
                          className="w-full h-full object-cover" 
                        />
                      </div>
                    ) : (
                      <div className="w-24 h-24 mx-auto rounded-full bg-gray-200 flex items-center justify-center mb-4">
                        <span className="text-2xl font-bold text-gray-400">
                          {candidate.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <h2 className="text-xl font-semibold text-primary">{candidate.name}</h2>
                    {candidate.bio && (
                      <p className="text-gray-600 mt-2 text-sm">{candidate.bio}</p>
                    )}
                    <p className="text-accent mt-2 font-medium">Current Votes: {candidate.votes}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="md:sticky top-24"
          >
            <Card variant="bordered" className="border-2 border-accent">
              <h3 className="text-xl font-bold text-accent mb-4">Your Vote</h3>
              
              {!selectedCandidate ? (
                <p className="text-gray-600">Please select a candidate to vote for.</p>
              ) : (
                <>
                  <div className="mb-4">
                    <p className="font-medium">Selected Candidate:</p>
                    <p className="text-primary font-bold">{selectedCandidate.name}</p>
                  </div>
                  
                  <div className="mb-4">
                    <p className="font-medium mb-2">Number of Votes:</p>
                    <div className="flex items-center">
                      <Button 
                        variant="outline" 
                        onClick={handleDecreaseVotes}
                        disabled={voteCount <= 1}
                        className="p-1"
                      >
                        <FaMinus />
                      </Button>
                      <span className="mx-4 text-xl font-bold">{voteCount}</span>
                      <Button 
                        variant="outline" 
                        onClick={handleIncreaseVotes}
                        className="p-1"
                      >
                        <FaPlus />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <p className="font-medium">Price per Vote:</p>
                    <p className="text-gray-600">₦{amountPerVote.toFixed(2)}</p>
                    
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="font-medium">Total Amount:</p>
                      <p className="text-2xl font-bold text-primary">₦{totalAmount.toFixed(2)}</p>
                    </div>
                  </div>
                  
                  <Button 
                    variant="primary" 
                    fullWidth 
                    onClick={handleProceedToPayment}
                  >
                    Proceed to Payment
                  </Button>
                </>
              )}
            </Card>
          </motion.div>
        </div>
      )}      {/* Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black z-40 backdrop-blur-sm"
              onClick={() => setShowPaymentModal(false)}
            />
            
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", duration: 0.5, bounce: 0.4 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8 border-t-4 border-primary">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                  <h2 className="text-2xl font-bold text-accent mb-6 flex items-center">
                    <span className="mr-3 bg-primary/10 text-primary p-2 rounded-full">
                      <FaVoteYea size={18} />
                    </span>
                    Payment Details
                  </h2>
                  
                  <div className="space-y-6">
                    <motion.div 
                      initial={{ x: -10, opacity: 0 }} 
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="bg-gray-50 p-4 rounded-lg"
                    >
                      <p className="font-medium text-gray-500">Candidate:</p>
                      <p className="text-primary font-bold text-lg mt-1">{selectedCandidate?.name}</p>
                    </motion.div>
                    
                    <motion.div 
                      initial={{ x: -10, opacity: 0 }} 
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="bg-gray-50 p-4 rounded-lg"
                    >
                      <p className="font-medium text-gray-500">Number of Votes:</p>
                      <p className="text-primary font-bold text-lg mt-1">{voteCount}</p>
                    </motion.div>
                    
                    <motion.div 
                      initial={{ x: -10, opacity: 0 }} 
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      className="bg-primary/5 p-4 rounded-lg border-l-4 border-primary"
                    >
                      <p className="font-medium text-gray-500">Total Amount:</p>
                      <p className="text-2xl font-bold text-primary mt-1">₦{totalAmount.toFixed(2)}</p>
                    </motion.div>
                  </div>
                  
                  <motion.p 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-gray-600 my-6 text-sm bg-blue-50 p-3 rounded-lg border-l-4 border-blue-400"
                  >
                    In a real application, you would be redirected to Interswitch for secure payment. For this demo, click the button below to simulate a successful payment.
                  </motion.p>
                  
                  <motion.div 
                    initial={{ y: 10, opacity: 0 }} 
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="flex gap-4"
                  >
                    <Button 
                      variant="outline" 
                      onClick={() => setShowPaymentModal(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button 
                      variant="primary" 
                      onClick={handleMockPayment}
                      className="flex-1"
                    >
                      Simulate Payment
                    </Button>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CandidatesPage;
