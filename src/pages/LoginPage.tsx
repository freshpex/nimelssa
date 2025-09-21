import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../hooks/useForm';

const LoginPage = () => {
  const { user, signIn, loading } = useAuth();
  const [authError, setAuthError] = useState('');  const location = useLocation();
  
  // Handle from path safely - it could be a string or an object depending on how Navigation was used
  const from = typeof location.state?.from === 'string' 
    ? location.state.from 
    : location.state?.from?.pathname || '/admin';
  
  const { values, errors, handleChange, handleBlur, handleSubmit, isSubmitting } = useForm({
    email: '',
    password: '',
  }, (values) => {
    const errors: {email?: string; password?: string} = {};
    
    if (!values.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      errors.email = 'Email address is invalid';
    }
    
    if (!values.password) {
      errors.password = 'Password is required';
    }
    
    return errors;
  });
  
  const onSubmit = async () => {
    setAuthError('');
    const { error } = await signIn(values.email, values.password);
    
    if (error) {
      setAuthError('Invalid email or password. Please try again.');
    }
  };
    if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner 
          size="lg" 
          variant="dots" 
          text="Loading authentication..." 
          className="text-center" 
        />
      </div>
    );
  }
  
  if (user) {
    return <Navigate to={from} replace />;
  }
    return (
    <div className="max-w-md mx-auto py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <Card variant="elevated" className="p-8 border-t-4 border-primary shadow-lg">
          <motion.div 
            className="text-center mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-2xl font-bold text-accent mb-2">Admin Login</h1>
            <p className="text-gray-600">
              Sign in to access the admin dashboard
            </p>
          </motion.div>
          
          <AnimatePresence>
            {authError && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-50 border-l-4 border-red-400 text-red-700 p-4 rounded-md mb-6 flex items-start"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-1 9a1 1 0 01-1-1v-4a1 1 0 112 0v4a1 1 0 01-1 1z" clipRule="evenodd" />
                </svg>
                <span>{authError}</span>
              </motion.div>
            )}
          </AnimatePresence>
          
          <motion.form 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(onSubmit);
            }}
          >
            <div className="space-y-5">
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.email}
                  fullWidth
                  placeholder="admin@nimelssa.org"
                />
              </motion.div>
              
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <Input
                  label="Password"
                  name="password"
                  type="password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.password}
                  fullWidth
                  placeholder="••••••••"
                />
              </motion.div>
              
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="pt-2"
              >
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  isLoading={isSubmitting}
                  className="py-3"
                >
                  {isSubmitting ? "Signing in..." : "Sign In"}
                </Button>
              </motion.div>
            </div>
          </motion.form>
        </Card>
      </motion.div>
    </div>
  );
};

export default LoginPage;
