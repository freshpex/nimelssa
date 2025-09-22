import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { FaInbox, FaUsers, FaTrophy, FaDatabase } from 'react-icons/fa';
import Button from './Button';

interface EmptyStateProps {
  type?: 'positions' | 'candidates' | 'results' | 'general';
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

const EmptyState = ({
  type = 'general',
  title,
  description,
  icon,
  action,
  className = ''
}: EmptyStateProps) => {
  // Default content based on type
  const getDefaultContent = () => {
    switch (type) {
      case 'positions':
        return {
          icon: <FaTrophy className="text-4xl text-gray-400" />,
          title: 'No Positions Available',
          description: 'There are currently no positions or awards available for voting. Please check back later or contact the administrator.'
        };
      case 'candidates':
        return {
          icon: <FaUsers className="text-4xl text-gray-400" />,
          title: 'No Candidates Available',
          description: 'There are currently no candidates available for this position. Please check back later or contact the administrator.'
        };
      case 'results':
        return {
          icon: <FaDatabase className="text-4xl text-gray-400" />,
          title: 'No Results Available',
          description: 'There are currently no voting results available. Please check back later when voting has concluded.'
        };
      default:
        return {
          icon: <FaInbox className="text-4xl text-gray-400" />,
          title: 'No Data Available',
          description: 'There is currently no data available. Please check back later or contact the administrator.'
        };
    }
  };

  const defaultContent = getDefaultContent();
  const finalIcon = icon || defaultContent.icon;
  const finalTitle = title || defaultContent.title;
  const finalDescription = description || defaultContent.description;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`flex flex-col items-center justify-center text-center p-8 ${className}`}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", damping: 12 }}
        className="mb-4"
      >
        {finalIcon}
      </motion.div>
      
      <motion.h3
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-xl font-semibold text-gray-700 mb-2"
      >
        {finalTitle}
      </motion.h3>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-gray-600 mb-6 max-w-md"
      >
        {finalDescription}
      </motion.p>
      
      {action && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button 
            variant="primary" 
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
};

export default EmptyState;