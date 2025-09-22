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
import { recoverAuthState } from './lib/auth-recovery';

// Protected route wrapper
const ProtectedRoute = ({ children }: { children: ReactElement }) => {
  const { user, loading } = useAuth();
  const [isTimingOut, setIsTimingOut] = useState(false);

  // This effect checks if authentication is taking too long.
  useEffect(() => {
    let timer: number | null = null;
    if (loading) {
      // If after 3 seconds we are still loading, assume the session is broken.
      timer = window.setTimeout(() => {
        console.error('Authentication is taking too long. Forcing logout.');
        setIsTimingOut(true);
        // The recovery function will handle the full logout and redirection.
        recoverAuthState();
      }, 3000); // 3-second timeout
    }
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [loading]);

  // While loading, show a simple spinner. If it times out, show a message.
  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
        <LoadingSpinner 
          size="lg" 
          variant="pulse" 
          text={isTimingOut ? "Session invalid. Logging out..." : "Verifying session..."}
          className="text-center" 
        />
      </div>
    );
  }
  
  // User is not admin or not authenticated
  if (!user || user.role !== 'admin') {
    console.log('Access denied: User not authenticated or not an admin.');
    // Redirect to login, preserving the intended destination.
    return <Navigate to="/login" replace state={{ from: window.location.pathname }} />;
  }
  
  // Access granted
  console.log('Access granted: User is an admin.');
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
