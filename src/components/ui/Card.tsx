import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'ref'> {
  variant?: 'default' | 'elevated' | 'bordered';
  padded?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, variant = 'default', padded = true, className = '', ...props }, ref) => {
    const baseStyles = 'rounded-lg bg-white';
    
    const variants = {
      default: '',
      elevated: 'shadow-md hover:shadow-lg transition-shadow',
      bordered: 'border border-gray-200',
    };
    
    const paddingClass = padded ? 'p-6' : '';
    
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className={`${baseStyles} ${variants[variant]} ${paddingClass} ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

export default Card;
