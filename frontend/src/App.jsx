import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import FarmerDashboard from './pages/FarmerDashboard';
import FPODashboard from './pages/FPODashboard';
import BankDashboard from './pages/BankDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Marketplace from './pages/Marketplace';
import Layout from './components/Layout';
import { getAuth } from './utils/auth';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();
    if (auth.user) {
      setUser(auth.user);
    }
    setLoading(false);
  }, []);

  const ProtectedRoute = ({ children, allowedRoles }) => {
    const auth = getAuth();
    
    if (!auth.token) {
      return <Navigate to="/login" />;
    }

    if (allowedRoles && !allowedRoles.includes(auth.user?.role)) {
      return <Navigate to="/" />;
    }

    return children;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
        
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout user={user} setUser={setUser}>
                {user?.role === 'farmer' && <FarmerDashboard />}
                {user?.role === 'fpo_admin' && <FPODashboard />}
                {user?.role === 'bank_officer' && <BankDashboard />}
                {user?.role === 'platform_admin' && <AdminDashboard />}
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/farmer"
          element={
            <ProtectedRoute allowedRoles={['farmer']}>
              <Layout user={user} setUser={setUser}>
                <FarmerDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/fpo"
          element={
            <ProtectedRoute allowedRoles={['fpo_admin']}>
              <Layout user={user} setUser={setUser}>
                <FPODashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/bank"
          element={
            <ProtectedRoute allowedRoles={['bank_officer']}>
              <Layout user={user} setUser={setUser}>
                <BankDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['platform_admin']}>
              <Layout user={user} setUser={setUser}>
                <AdminDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/marketplace"
          element={
            <ProtectedRoute allowedRoles={['farmer']}>
              <Layout user={user} setUser={setUser}>
                <Marketplace />
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;

