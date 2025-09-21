import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  variant?: 'spinner' | 'dots' | 'pulse';
  text?: string;
}

const LoadingSpinner = ({ 
  size = 'md', 
  className = '',
  variant = 'spinner',
  text
}: LoadingSpinnerProps) => {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
  };

    const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const renderSpinner = () => (
    <motion.div
      className={`${sizes[size]} rounded-full border-4 border-t-primary border-r-primary/30 border-b-primary/10 border-l-primary/60`}
      animate={{ rotate: 360 }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'linear',
      }}
    />
  );

  const renderDots = () => (
    <div className="flex space-x-2">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className={`bg-primary rounded-full ${size === 'sm' ? 'w-2 h-2' : size === 'md' ? 'w-3 h-3' : 'w-4 h-4'}`}
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: i * 0.2,
          }}
        />
      ))}
    </div>
  );

  const renderPulse = () => (
    <div className={sizes[size]}>
      <motion.div
        className="w-full h-full bg-primary/20 rounded-full"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <div className="w-full h-full bg-primary/50 rounded-full flex items-center justify-center">
          <div className="w-2/3 h-2/3 bg-primary rounded-full"></div>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      {variant === 'spinner' ? renderSpinner() : variant === 'dots' ? renderDots() : renderPulse()}
      {text && <p className={`text-primary font-medium animate-pulse ${textSizes[size]}`}>{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
