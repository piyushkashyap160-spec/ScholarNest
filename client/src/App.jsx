import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';
import ProtectedRoute from './components/ProtectedRoute';

// 10 Clean Pages
import Home from './pages/Home';
import ScholarshipDetail from './pages/ScholarshipDetail';
import Eligibility from './pages/Eligibility';
import Auth from './pages/Auth';
import StudentDashboard from './pages/StudentDashboard';
import Profile from './pages/Profile';
import Apply from './pages/Apply';
import MyApplications from './pages/MyApplications';
import AdminReview from './pages/AdminReview';
import AdminScholarships from './pages/AdminScholarships';
import MeritList from './pages/MeritList';
import AdminStudents from './pages/AdminStudents';

const PublicLayout = () => (
  <div className="min-h-screen flex flex-col bg-[#FAF7F2] dark:bg-slate-950">
    <Navbar />
    <main className="flex-1 pb-20"><Outlet /></main>
    <Footer />
    <ChatWidget />
  </div>
);

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="min-h-screen flex bg-[#FAF7F2] dark:bg-slate-950">
      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden h-14 px-4 flex items-center justify-between bg-white dark:bg-slate-900 border-b border-stone-200 dark:border-slate-800 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} aria-label="Menu" className="p-2 rounded-lg"><Menu className="w-5 h-5" /></button>
          <span className="font-heading font-extrabold text-base text-slate-900 dark:text-white">Scholar<span className="text-[#0F766E]">Nest</span></span>
          <div className="w-9" />
        </header>
        <main className="flex-1 px-4 pt-4 pb-24 sm:px-6 sm:pt-6 sm:pb-24 lg:px-8 lg:pt-8 lg:pb-28 max-w-7xl w-full mx-auto"><Outlet /></main>
      </div>
      <ChatWidget />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/scholarships/:id" element={<ScholarshipDetail />} />
                <Route path="/eligibility" element={<Eligibility />} />
                <Route path="/login" element={<Auth />} />
                <Route path="/register" element={<Auth />} />
              </Route>

              <Route element={<DashboardLayout />}>
                <Route path="/student" element={<ProtectedRoute allowedRoles={['student', 'admin']}><StudentDashboard /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute allowedRoles={['student', 'admin']}><Profile /></ProtectedRoute>} />
                <Route path="/apply/:schemeId" element={<ProtectedRoute allowedRoles={['student', 'admin']}><Apply /></ProtectedRoute>} />
                <Route path="/applications" element={<ProtectedRoute allowedRoles={['student', 'admin']}><MyApplications /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminReview /></ProtectedRoute>} />
                <Route path="/admin/scholarships" element={<ProtectedRoute allowedRoles={['admin']}><AdminScholarships /></ProtectedRoute>} />
                <Route path="/admin/merit-list" element={<ProtectedRoute allowedRoles={['admin']}><MeritList /></ProtectedRoute>} />
                <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><AdminStudents /></ProtectedRoute>} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
