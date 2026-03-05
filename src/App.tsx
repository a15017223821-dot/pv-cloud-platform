import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import Layout from './components/Layout';
import ProjectList from './pages/ProjectList';
import ProjectNew from './pages/ProjectNew';
import ProjectDetail from './pages/ProjectDetail';
import Calculator from './pages/Calculator';
import KnowledgeBase from './pages/KnowledgeBase';
import News from './pages/News';
import Auth from './pages/Auth';
import Profile from './pages/Profile';

import { useStore } from './store/useStore';

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { fetchCurrentUser } = useStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchCurrentUser(); // Fetch profile when session exists
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchCurrentUser();
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <div className="p-4 text-center">加载中...</div>;
  if (!session) return <Navigate to="/auth" replace />;

  return children;
};

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <Toaster position="top-center" toastOptions={{
        className: 'text-sm font-medium',
        duration: 2000,
        style: {
            background: '#333',
            color: '#fff',
        },
      }} />
      <Routes>
        <Route path="/auth" element={<Auth />} />
        
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<ProjectList />} />
          <Route path="calculator" element={<Calculator />} />
          <Route path="knowledge" element={<KnowledgeBase />} />
          <Route path="news" element={<News />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        
        <Route path="/project/new" element={<ProtectedRoute><ProjectNew /></ProtectedRoute>} />
        <Route path="/project/:id" element={<ProtectedRoute><ProjectDetail /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
