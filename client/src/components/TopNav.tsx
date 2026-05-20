import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Settings, Menu, Sun, Moon, User, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { ProfileModal } from './ProfileModal';
import { LogoutModal } from './LogoutModal';

export function TopNav({ onMenuClick }: { onMenuClick: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';

  // State for managing dropdown menus and modals
  const [activeDropdown, setActiveDropdown] = useState<'notif' | 'settings' | 'profile' | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle search input changes and update URL parameters
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    const newParams = new URLSearchParams(searchParams);
    if (q) newParams.set('q', q);
    else newParams.delete('q');
    
    // Redirect to home if searching from another page
    if (location.pathname !== '/') {
      navigate(`/?${newParams.toString()}`);
    } else {
      setSearchParams(newParams);
    }
  };

  // Toggle specific dropdown menu
  const toggleDropdown = (name: 'notif' | 'settings' | 'profile') => {
    setActiveDropdown(prev => prev === name ? null : name);
  };

  // Handle logout confirmation
  const handleLogoutConfirm = () => {
    logout();
    setIsLogoutModalOpen(false);
    navigate('/login');
  };

  return (
    <>
      <header className="h-16 border-b border-[var(--border-color)] bg-[var(--bg-glass)] backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8 transition-colors duration-300">
        <div className="flex items-center gap-4">
          <button onClick={onMenuClick} className="lg:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors active:scale-95">
            <Menu size={20} />
          </button>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className={`text-sm font-medium transition-colors py-5 ${location.pathname === '/' ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
              {t('nav.toolDirectory')}
            </Link>
            <Link to="/chat" className={`text-sm font-medium transition-colors py-5 ${location.pathname === '/chat' ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
              {t('nav.aiAssistant')}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4 lg:gap-6" ref={dropdownRef}>
          <div className="relative hidden sm:block w-64 lg:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={16} />
            <input 
              type="text" 
              placeholder={t('nav.searchPlaceholder')}
              value={searchQuery}
              onChange={handleSearch}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-full pl-10 pr-4 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all"
            />
          </div>

          <div className="flex items-center gap-2 lg:gap-3 text-[var(--text-secondary)] relative">
            {/* Notifications */}
            <div className="relative">
              <button onClick={() => toggleDropdown('notif')} className={`transition-colors p-2 rounded-full hover:bg-[var(--bg-secondary)] active:scale-95 ${activeDropdown === 'notif' ? 'text-[var(--accent)] bg-[var(--bg-secondary)]' : 'hover:text-[var(--accent)]'}`}>
                <Bell size={18} />
              </button>
              {activeDropdown === 'notif' && (
                <div className="absolute right-0 mt-2 w-64 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl shadow-lg py-4 px-4 z-50">
                  <p className="text-sm text-[var(--text-secondary)] text-center">No new notifications</p>
                </div>
              )}
            </div>

            {/* Settings */}
            <div className="relative">
              <button onClick={() => toggleDropdown('settings')} className={`transition-colors p-2 rounded-full hover:bg-[var(--bg-secondary)] active:scale-95 ${activeDropdown === 'settings' ? 'text-[var(--accent)] bg-[var(--bg-secondary)]' : 'hover:text-[var(--accent)]'}`}>
                <Settings size={18} />
              </button>
              {activeDropdown === 'settings' && (
                <div className="absolute right-0 mt-2 w-48 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl shadow-lg py-2 z-50">
                  <button onClick={toggleTheme} className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors active:scale-95">
                    {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                    {theme === 'light' ? t('nav.darkMode') : t('nav.lightMode')}
                  </button>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative ml-2">
              <button onClick={() => toggleDropdown('profile')} className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 via-red-500 to-yellow-500 flex items-center justify-center text-white overflow-hidden border border-[var(--border-color)] shadow-sm active:scale-95 transition-transform">
                 <User size={18} strokeWidth={2.5} />
              </button>
              {activeDropdown === 'profile' && (
                <div className="absolute right-0 mt-2 w-48 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl shadow-lg py-2 z-50">
                  <button 
                    onClick={() => {
                      setIsProfileModalOpen(true);
                      setActiveDropdown(null);
                    }} 
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors active:scale-95"
                  >
                    <User size={16} /> {t('nav.myProfile')}
                  </button>
                  <button 
                    onClick={() => {
                      setIsLogoutModalOpen(true);
                      setActiveDropdown(null);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors active:scale-95"
                  >
                    <LogOut size={16} /> {t('nav.signOut')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <ProfileModal 
        isOpen={isProfileModalOpen} 
        onClose={() => setIsProfileModalOpen(false)} 
      />
      
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogoutConfirm}
      />
    </>
  );
}
