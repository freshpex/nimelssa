import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaExclamationTriangle } from 'react-icons/fa';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useVoting } from '../context/VotingContext';

const PositionsPage = () => {
  const { positions, positionsLoading, fetchPositions, selectPosition } = useVoting();
  const navigate = useNavigate();
  const [fetchAttempts, setFetchAttempts] = useState(0);
  const [fetchError, setFetchError] = useState(false);
  const MAX_FETCH_ATTEMPTS = 3;  useEffect(() => {
    // Only attempt to fetch a limited number of times
    if (fetchAttempts < MAX_FETCH_ATTEMPTS) {
      const fetchData = async () => {
        try {
          // Add a small timeout between attempts to prevent rapid loops
          if (fetchAttempts > 0) {
            const backoffDelay = Math.min(Math.pow(2, fetchAttempts) * 1000, 8000); // Exponential backoff with 8s max
            console.log(`Will retry in ${backoffDelay/1000} seconds... (Attempt ${fetchAttempts+1}/${MAX_FETCH_ATTEMPTS})`);
            await new Promise(resolve => setTimeout(resolve, backoffDelay));
          }
          
          await fetchPositions();
          setFetchError(false);
          // Reset attempts count on success
          setFetchAttempts(0);
        } catch (error) {
          console.error("Failed to fetch positions:", error);
          setFetchError(true);
          setFetchAttempts(prev => prev + 1);
        }
      };
      
      fetchData();
    }
  }, [fetchPositions, fetchAttempts]);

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

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };  if (positionsLoading && fetchAttempts < MAX_FETCH_ATTEMPTS) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner 
          size="lg" 
          variant="dots" 
          text="Loading positions..." 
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
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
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
