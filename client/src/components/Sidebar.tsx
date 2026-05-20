import React from 'react';
import { LayoutGrid, Zap } from 'lucide-react';
import { categories, iconMap } from '../data/mockData';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const activeCategory = searchParams.get('category');

  // Handle category selection and update URL parameters
  const handleSelectCategory = (id: string | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (id) newParams.set('category', id);
    else newParams.delete('category');
    navigate(`/?${newParams.toString()}`);
    onClose(); // Close sidebar on mobile after selection
  };

  return (
    <div className={`w-64 h-screen bg-[var(--bg-secondary)] border-r border-[var(--border-color)] flex flex-col fixed left-0 top-0 z-50 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSelectCategory(null)}>
          <div className="w-6 h-6 bg-[var(--accent)] rounded flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Zap size={14} fill="currentColor" />
          </div>
          <span className="font-semibold tracking-tight text-[var(--text-primary)]">Core Gallery</span>
        </div>
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-y-auto py-6">
        <div className="px-6 mb-4">
          <h3 className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-1">{t('sidebar.categories')}</h3>
          <p className="text-[10px] text-[var(--text-secondary)] opacity-70 uppercase tracking-wider">{t('sidebar.curatedIntelligence')}</p>
        </div>

        <nav className="space-y-1 px-3">
          <button
            onClick={() => handleSelectCategory(null)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors active:scale-95 ${!activeCategory
              ? 'bg-[var(--accent)] text-white font-medium shadow-md shadow-blue-500/20'
              : 'text-[var(--text-secondary)] hover:bg-[var(--border-color)] hover:text-[var(--text-primary)]'
              }`}
          >
            <LayoutGrid size={18} className={!activeCategory ? 'text-white' : ''} />
            {t('sidebar.allTools')}
          </button>
          {categories.map((cat) => {
            const Icon = iconMap[cat.icon];
            const isActive = activeCategory === cat.id;
            const label = t(cat.name as any);
            return (
              <button
                key={cat.id}
                onClick={() => handleSelectCategory(cat.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors active:scale-95 ${isActive
                  ? 'bg-[var(--accent)] text-white font-medium shadow-md shadow-blue-500/20'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--border-color)] hover:text-[var(--text-primary)]'
                  }`}
              >
                <Icon size={18} className={isActive ? 'text-white' : ''} />
                {label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
