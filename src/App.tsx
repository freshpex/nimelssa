import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import type { ReactElement } from 'react';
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
// Protected route wrapper
const ProtectedRoute = ({ children }: { children: ReactElement }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }
  
  if (!user || !user.role || user.role !== 'admin') {
    return <Navigate to="/login" replace state={{ from: window.location }} />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <VotingProvider>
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
