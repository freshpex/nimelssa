import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import { FaHome, FaSearch } from 'react-icons/fa';

const NotFoundPage = () => {
  return (
    <div className="max-w-2xl mx-auto text-center py-16">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        {/* Background elements */}
        <motion.div 
          className="absolute -z-10 w-64 h-64 rounded-full bg-accent/5 blur-3xl" 
          style={{ top: '-20%', right: '10%' }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1 }}
        />
        <motion.div 
          className="absolute -z-10 w-72 h-72 rounded-full bg-primary/5 blur-3xl" 
          style={{ bottom: '-10%', left: '5%' }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
        />
        
        <div className="mb-12 relative">
          <div className="relative inline-block">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: [0, 5, -5, 0] }}
              transition={{ 
                scale: { delay: 0.2, duration: 0.5, type: "spring" },
                rotate: { delay: 0.7, duration: 1.5, repeat: Infinity, repeatType: "reverse" }
              }}
              className="text-9xl font-bold bg-gradient-to-br from-primary/90 to-accent text-transparent bg-clip-text mb-4 select-none"
            >
              404
            </motion.div>
            
            {/* Animated search icon */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="absolute -top-5 -right-5"
            >
              <motion.div
                animate={{ 
                  x: [0, 15, -5, 0],
                  y: [0, -10, 5, 0],
                  rotate: [0, 15, -15, 0]
                }}
                transition={{ 
                  duration: 5, 
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              >
                <FaSearch className="text-4xl text-accent/70" />
              </motion.div>
            </motion.div>
          </div>
          
          <motion.h1 
            className="text-3xl md:text-4xl font-bold text-accent mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Page Not Found
          </motion.h1>
          
          <motion.p 
            className="text-gray-600 max-w-md mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Sorry, the page you're looking for doesn't exist or has been moved.
          </motion.p>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Link to="/">
            <Button variant="primary" size="lg" className="flex items-center gap-2 px-8 py-3">
              <FaHome />
              Return to Home
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
