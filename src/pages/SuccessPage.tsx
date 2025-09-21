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
    <div className="max-w-lg mx-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Card variant="elevated" className="text-center py-8">
          <div className="mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              className="mx-auto text-green-500 text-7xl"
            >
              <FaCheckCircle />
            </motion.div>
          </div>
          
          <h1 className="text-3xl font-bold text-accent mb-4">Vote Successful!</h1>
          
          <div className="mb-6">
            <p className="text-gray-700">
              Thank you for casting your vote in the NIMELSSA election.
            </p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg mb-6 mx-auto max-w-sm">
            <div className="mb-3">
              <p className="text-sm text-gray-600">Candidate</p>
              <p className="font-medium text-primary">{state.candidateName}</p>
            </div>
            
            <div className="mb-3">
              <p className="text-sm text-gray-600">Vote Count</p>
              <p className="font-medium">{state.voteCount || voteCount}</p>
            </div>
            
            <div className="mb-3">
              <p className="text-sm text-gray-600">Amount Paid</p>
              <p className="font-medium">₦{(state.totalAmount || totalAmount).toFixed(2)}</p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600">Transaction Reference</p>
              <p className="font-medium text-xs break-all">{state.transactionRef}</p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/">
              <Button variant="outline" className="flex items-center gap-2">
                <FaHome />
                Back to Home
              </Button>
            </Link>
            
            <Link to="/vote">
              <Button variant="primary" className="flex items-center gap-2">
                <FaVoteYea />
                Vote Again
              </Button>
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default SuccessPage;
