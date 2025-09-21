import { useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaHome, FaVoteYea } from 'react-icons/fa';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useVoting } from '../context/VotingContext';

interface VoteSuccessState {
  candidateName?: string;
  voteCount?: number;
  totalAmount?: number;
  transactionRef?: string;
}

const SuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as VoteSuccessState;
  const { castVote, selectedCandidate, voteCount, totalAmount } = useVoting();
  
  useEffect(() => {
    const processVote = async () => {
      if (state?.transactionRef && selectedCandidate) {
        try {
          await castVote(state.transactionRef);
        } catch (error) {
          console.error('Error processing vote:', error);
          // Could add error handling UI here
        }
      } else if (!state?.transactionRef || !state?.candidateName) {
        // If no transaction data, redirect to voting page
        navigate('/vote');
      }
    };
    
    processVote();
  }, [state, castVote, selectedCandidate, navigate]);

  if (!state?.candidateName) {
    return null; // Will redirect in useEffect
  }
  return (
    <div className="max-w-xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Card variant="elevated" className="text-center py-12 px-6 shadow-lg border-t-4 border-green-500">
          <motion.div 
            className="relative mb-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                type: 'spring', 
                stiffness: 200, 
                damping: 15, 
                delay: 0.2 
              }}
              className="mx-auto text-green-500 text-8xl relative z-10"
            >
              <FaCheckCircle />
            </motion.div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.5, 1] }}
              transition={{ delay: 0.4, duration: 1 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-32 h-32 rounded-full bg-green-100 opacity-70"></div>
            </motion.div>
          </motion.div>
          
          <motion.h1 
            className="text-3xl font-bold text-accent mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            Vote Successful!
          </motion.h1>
          
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <p className="text-gray-700">
              Thank you for casting your vote in the NIMELSSA election.
            </p>
          </motion.div>
          
          <motion.div 
            className="bg-gradient-to-br from-green-50 to-white p-6 rounded-xl shadow-inner mb-8 mx-auto max-w-sm border border-green-100"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <motion.div 
              className="mb-4 flex items-center"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <div className="w-2 h-12 bg-primary rounded-full mr-3"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">Candidate</p>
                <p className="font-semibold text-lg text-primary">{state.candidateName}</p>
              </div>
            </motion.div>
            
            <div className="grid grid-cols-2 gap-4">
              <motion.div 
                className="bg-white p-3 rounded-lg shadow-sm"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.0 }}
              >
                <p className="text-xs font-medium text-gray-500">Vote Count</p>
                <p className="font-bold text-xl">{state.voteCount || voteCount}</p>
              </motion.div>
              
              <motion.div 
                className="bg-white p-3 rounded-lg shadow-sm"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.1 }}
              >
                <p className="text-xs font-medium text-gray-500">Amount Paid</p>
                <p className="font-bold text-xl">₦{(state.totalAmount || totalAmount).toFixed(2)}</p>
              </motion.div>
            </div>
            
            <motion.div 
              className="mt-4 bg-gray-50 p-3 rounded-lg border border-dashed border-gray-300"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              <p className="text-xs font-medium text-gray-500">Transaction Reference</p>
              <p className="font-medium text-xs break-all">{state.transactionRef}</p>
            </motion.div>
          </motion.div>
          
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 }}
          >
            <Link to="/">
              <Button variant="outline" className="flex items-center gap-2 px-6">
                <FaHome />
                Back to Home
              </Button>
            </Link>
            
            <Link to="/vote">
              <Button variant="primary" className="flex items-center gap-2 px-6">
                <FaVoteYea />
                Vote Again
              </Button>
            </Link>
          </motion.div>
        </Card>
      </motion.div>
    </div>
  );
};

export default SuccessPage;
