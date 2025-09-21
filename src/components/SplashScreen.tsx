import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NimelsaLogo from './ui/NimelsaLogo';

type SplashScreenProps = {
  minDisplayTime?: number;
};

const SplashScreen = ({ minDisplayTime = 2000 }: SplashScreenProps) => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    // Ensure the splash screen is displayed for at least minDisplayTime milliseconds
    const timer = setTimeout(() => {
      setShow(false);
    }, minDisplayTime);

    return () => clearTimeout(timer);
  }, [minDisplayTime]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 bg-white flex flex-col items-center justify-center z-[9999]"
        >
          <div className="relative">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="absolute -inset-10 rounded-full bg-primary/5"
            />
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="absolute -inset-5 rounded-full bg-primary/10"
            />
            <motion.div
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, 5, 0, -5, 0]
              }}
              transition={{
                scale: {
                  repeat: Infinity,
                  duration: 2,
                  ease: "easeInOut"
                },
                rotate: {
                  repeat: Infinity,
                  duration: 5,
                  ease: "easeInOut"
                }
              }}
            >
              <NimelsaLogo width={150} height={150} />
            </motion.div>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 text-center"
          >
            <h1 className="text-3xl font-bold text-primary mb-2">
              NIMELSSA Voting
            </h1>
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ delay: 0.8, duration: 0.7 }}
              className="h-1 bg-gradient-to-r from-primary to-accent rounded-full w-40 mx-auto mt-2"
            />
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="text-gray-600 mt-4"
            >
              Nigerian Medical Laboratory Science Students' Association
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
