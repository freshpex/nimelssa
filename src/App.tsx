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
  
  if (loading) {
    return <>
      <LoadingSpinner 
          size="lg" 
          variant="pulse" 
          text="Loading..." 
          className="text-center" 
        />
    </>;
  }
  if (!user || !user.role || user.role !== 'admin') {
    // Use only the pathname string instead of the whole window.location object
    return <Navigate to="/login" replace state={{ from: window.location.pathname }} />;
  }
  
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
