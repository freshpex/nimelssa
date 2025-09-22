import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { useState, useEffect, type ReactElement } from 'react';
import { AuthProvider } from './context/AuthContext';
import { VotingProvider } from './context/VotingContext';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import PositionsPage from './pages/PositionsPage';
import CandidatesPage from './pages/CandidatesPage';
import SuccessPage from './pages/SuccessPage';
import ResultsPage from './pages/ResultsPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import { useAuth } from './context/AuthContext';
import SplashScreen from './components/SplashScreen';
import LoadingSpinner from './components/ui/LoadingSpinner';

// Protected route wrapper
const ProtectedRoute = ({ children }: { children: ReactElement }) => {
  const { user, loading } = useAuth();
  const [retryCount, setRetryCount] = useState(0);
  
  // Use effect to retry authentication if it's still loading after a delay
  useEffect(() => {
    let timer: number | null = null;
    
    if (loading && retryCount < 3) {
      // Wait 1 second and increment retry count
      timer = window.setTimeout(() => {
        console.log(`Auth still loading, retry attempt ${retryCount + 1}/3`);
        setRetryCount(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [loading, retryCount]);
  
  // Check if cached user data exists
  useEffect(() => {
    if (loading && retryCount >= 2) {
      const storedUser = localStorage.getItem('nimelssa_user');
      if (storedUser) {
        try {
          // Don't use the stored user directly here, this just triggers a refresh
          console.log('Cache hit for user data, triggering refresh');
          
          // Force auth check by dispatching an event
          if ('dispatchEvent' in window) {
            window.dispatchEvent(new Event('storage'));
          }
        } catch (e) {
          console.error('Error parsing stored user:', e);
        }
      }
    }
  }, [loading, retryCount]);
  
  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
        <LoadingSpinner 
          size="lg" 
          variant="pulse" 
          text={`Loading${'.'.repeat((retryCount % 3) + 1)}`}
          className="text-center" 
        />
        {retryCount >= 2 && (
          <p className="text-gray-500 mt-4 text-center">
            Taking longer than expected. Please ensure you have a stable connection.
          </p>
        )}
      </div>
    );
  }
  
  if (!user || !user.role || user.role !== 'admin') {
    console.log('Access denied: User not authenticated or not admin');
    // Use only the pathname string instead of the whole window.location object
    return <Navigate to="/login" replace state={{ from: window.location.pathname }} />;
  }
  
  console.log('Access granted: User is admin');
  return children;
};

function App() {
  const [showSplash, setShowSplash] = useState(true);
  
  useEffect(() => {
    // Hide splash screen after 2.5 seconds
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    
    return () => clearTimeout(timer);
  }, []);
  
  return (
    <Router>
      <AuthProvider>
        <VotingProvider>
          {showSplash && <SplashScreen />}
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/vote" element={<PositionsPage />} />
              <Route path="/vote/candidates/:positionId" element={<CandidatesPage />} />
              <Route path="/vote/success" element={<SuccessPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/admin" element={
                <ProtectedRoute>
                  <AdminPage />
                </ProtectedRoute>
              } />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </VotingProvider>
      </AuthProvider>
    </Router>
  );
}

export default App
