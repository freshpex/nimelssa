import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../hooks/useForm';

const LoginPage = () => {
  const { user, signIn, loading } = useAuth();
  const [authError, setAuthError] = useState('');
  const location = useLocation();
  
  const from = location.state?.from?.pathname || '/admin';
  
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
        <div className="animate-pulse-slow text-primary text-2xl">Loading...</div>
      </div>
    );
  }
  
  if (user) {
    return <Navigate to={from} replace />;
  }
  
  return (
    <div className="max-w-md mx-auto py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card variant="elevated" className="p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-accent">Admin Login</h1>
            <p className="text-gray-600 mt-2">
              Sign in to access the admin dashboard
            </p>
          </div>
          
          {authError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
              {authError}
            </div>
          )}
          
          <form onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(onSubmit);
          }}>
            <div className="space-y-4">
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
              
              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isSubmitting}
              >
                Sign In
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  );
};

export default LoginPage;
