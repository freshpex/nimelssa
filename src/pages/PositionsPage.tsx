import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft } from 'react-icons/fa';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useVoting } from '../context/VotingContext';

const PositionsPage = () => {
  const { positions, positionsLoading, fetchPositions, selectPosition } = useVoting();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPositions();
  }, [fetchPositions]);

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
  };

  if (positionsLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-pulse-slow text-primary text-2xl">Loading positions...</div>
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
