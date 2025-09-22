import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaExclamationTriangle } from 'react-icons/fa';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useVoting } from '../context/VotingContext';

const PositionsPage = () => {
  const { 
    positions, 
    positionsLoading: contextLoading, 
    fetchPositions, 
    selectPosition, 
    connectionState,
    retryAttempts 
  } = useVoting();
  const [positionsLoading, setPositionsLoading] = useState(contextLoading);
  const navigate = useNavigate();
  const [fetchAttempts, setFetchAttempts] = useState(0);
  const [fetchError, setFetchError] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const MAX_FETCH_ATTEMPTS = 3;
    // Keep our local loading state in sync with context loading state
  useEffect(() => {
    setPositionsLoading(contextLoading);
  }, [contextLoading]);

  useEffect(() => {
    // Only run this effect once on initial mount
    if (isInitialLoad) {
      setIsInitialLoad(false);
      
      const fetchData = async () => {
        try {
          await fetchPositions();
          setFetchError(false);
          setFetchAttempts(0);
        } catch (error) {
          console.error("Failed to fetch positions:", error);
          setFetchError(true);
          setFetchAttempts(1); // Start at 1 for the first failure
        }
      };
      
      fetchData();
    }
  }, [fetchPositions, isInitialLoad]);
  
  // Handle retry attempts separately
  const handleRetry = async () => {
    if (fetchAttempts < MAX_FETCH_ATTEMPTS) {
      try {
        setFetchError(false);
        setPositionsLoading(true);
        
        // Add backoff delay before retry
        const backoffDelay = Math.min(Math.pow(2, fetchAttempts) * 1000, 8000);
        console.log(`Will retry in ${backoffDelay/1000} seconds... (Attempt ${fetchAttempts+1}/${MAX_FETCH_ATTEMPTS})`);
        await new Promise(resolve => setTimeout(resolve, backoffDelay));
        
        await fetchPositions();
        setFetchError(false);
        setFetchAttempts(0); // Reset on success
      } catch (error) {
        console.error("Retry failed:", error);
        setFetchError(true);
        setFetchAttempts(prev => prev + 1);
      } finally {
        setPositionsLoading(false);
      }
    }
  };

  // Enhanced network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      console.log('Network: back online');
      if (fetchError) {
        // Auto-retry when coming back online
        setFetchError(false);
        setFetchAttempts(0);
        fetchPositions();
      }
    };

    const handleOffline = () => {
      console.log('Network: gone offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [fetchError, fetchPositions]);

  const handleSelectPosition = (position: any) => {
    selectPosition(position);
    navigate(`/vote/candidates/${position.id}`);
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
  // LOADING STATE
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };
  
  // Only show loading spinner on initial load or during intentional retries
  // This prevents the blinking effect when API calls fail repeatedly
  if ((positionsLoading && isInitialLoad) || (positionsLoading && fetchAttempts > 0 && fetchAttempts < MAX_FETCH_ATTEMPTS)) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner 
          size="lg" 
          variant="dots" 
          text={`Loading positions${fetchAttempts > 0 ? ` (Attempt ${fetchAttempts}/${MAX_FETCH_ATTEMPTS})` : ''}...`} 
          className="text-center" 
        />
      </div>
    );
  }
    if (fetchError || fetchAttempts >= MAX_FETCH_ATTEMPTS) {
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
          We're having trouble connecting to the server. This might be due to network issues or the server may be temporarily unavailable.
        </motion.p>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-gray-500 text-sm mb-6"
        >
          {navigator.onLine ? 
            "Your internet connection seems to be working, but we can't reach our servers." : 
            "You appear to be offline. Please check your internet connection."}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >          <Button 
            variant="primary"
            onClick={handleRetry}
          >
            Try Again
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* MAIN STATE */}
      <div className="mb-8">
        <Link to="/" className="inline-flex items-center text-accent hover:underline mb-4">
          <FaArrowLeft className="mr-2" /> Back to Home
        </Link>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-4xl font-bold text-accent"
        >
          Select a Position to Vote
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-gray-600 mt-2"
        >
          Choose from the available positions or awards below to cast your vote.
        </motion.p>
        
        {/* Connection Status Banner */}
        {(connectionState !== 'online' || fetchError) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 p-3 rounded-md text-sm ${
              connectionState === 'offline' 
                ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                : connectionState === 'reconnecting'
                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                : fetchError
                ? 'bg-red-100 text-red-800 border border-red-200'
                : ''
            }`}
          >
            {connectionState === 'offline' && '🔌 You are offline. Showing available positions.'}
            {connectionState === 'reconnecting' && `🔄 Reconnecting... (Attempt ${retryAttempts})`}
            {fetchError && connectionState === 'online' && '⚠️ Having trouble loading positions. Showing cached data.'}
          </motion.div>
        )}
      </div>

      {positions.length === 0 ? (
        <Card variant="bordered" className="p-8 text-center">
          <h3 className="text-xl font-semibold mb-2">No Positions Available</h3>
          <p className="text-gray-600 mb-4">There are currently no positions or awards available for voting.</p>
          <Link to="/">
            <Button variant="primary">Return to Home</Button>
          </Link>
        </Card>
      ) : (
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid md:grid-cols-2 gap-6"
        >
          {positions.map((position) => (
            <motion.div key={position.id} variants={item}>
              <Card 
                variant="elevated" 
                className="hover:shadow-lg transition-all cursor-pointer"
                onClick={() => handleSelectPosition(position)}
              >
                <div className="flex items-center">
                  {position.image_url && (
                    <div className="mr-4 w-16 h-16 rounded-md overflow-hidden">
                      <img 
                        src={position.image_url} 
                        alt={position.title}
                        className="w-full h-full object-cover" 
                      />
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-semibold text-primary">{position.title}</h2>
                    <p className="text-gray-600 mt-1">{position.description}</p>
                    <Button variant="ghost" className="mt-2 text-accent">
                      View Candidates →
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default PositionsPage;
