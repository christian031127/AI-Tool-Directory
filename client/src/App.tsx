import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { DashboardView } from './views/DashboardView';
import { ChatView } from './views/ChatView';
import { ToolDetailsView } from './views/ToolDetailsView';
import { LoginView } from './views/LoginView';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// ProtectedRoute component ensures only authenticated users can access certain routes
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    // Redirect to login if not authenticated
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

// Main layout component wrapping the authenticated views
function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex transition-colors duration-300">
      {/* Mobile Sidebar Overlay: Closes sidebar when clicked outside */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar navigation component */}
      <Sidebar 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen w-full">
        {/* Top navigation bar */}
        <TopNav onMenuClick={() => setIsSidebarOpen(true)} />
        
        {/* Main content area where nested routes are rendered */}
        <main className="flex-1 overflow-y-auto relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Root application component setting up providers and routing
export default function App() {
  return (
    // Wrap the app with global context providers
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public route for login */}
              <Route path="/login" element={<LoginView />} />
              
              {/* Protected routes wrapped in Layout */}
              <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route index element={<DashboardView />} />
                <Route path="chat" element={<ChatView />} />
                <Route path="tool/:id" element={<ToolDetailsView />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
