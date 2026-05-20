import React, { useState, useEffect } from 'react';
import { LayoutGrid, List, Loader2 } from 'lucide-react';
import { ToolCard } from '../components/ToolCard';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';
import type { TranslationKey } from '../i18n/translations';

interface Tool {
  _id: string; // MongoDB azonosító
  title: string;
  description: string;
  image: string;
  category: string;
  icon: string;
  url: string;
  tags: string[];
  isTrending: boolean;
}

export function DashboardView() {
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();

  const [tools, setTools] = useState<Tool[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const searchQuery = searchParams.get('q') || '';
  const activeCategory = searchParams.get('category');

  const categoryTranslationMap: Record<string, TranslationKey> = {
    nlp: 'sidebar.textGeneration',
    image: 'sidebar.imageSynthesis',
    code: 'sidebar.codeAssistants',
    audio: 'sidebar.audioProcessing',
    data: 'sidebar.dataAnalysis',
    system: 'sidebar.videoGeneration',
  };

  const activeCategoryLabel = activeCategory
    ? categoryTranslationMap[activeCategory]
      ? t(categoryTranslationMap[activeCategory])
      : activeCategory.toUpperCase()
    : t('sidebar.allTools');

  useEffect(() => {
    const fetchTools = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get('http://localhost:5000/api/tools');
        setTools(response.data);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching tools:', err);
        setError(t('dashboard.errorLoading'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchTools();
  }, []);

  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory ? tool.category === activeCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto flex flex-col min-h-full">
      {/* Hero Section */}
      <div className="mb-12 sm:mb-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="max-w-2xl">
          <h4 className="text-[var(--accent)] font-bold tracking-widest uppercase text-xs mb-3">
            {activeCategoryLabel}
          </h4>
          <h1 className="text-4xl sm:text-5xl font-black text-[var(--text-primary)] tracking-tight mb-6 leading-[1.1]">
            {t('dashboard.heroTitle1')}
            <span className="text-[var(--accent)]">{t('dashboard.heroTitleHighlight')}</span>
            {t('dashboard.heroTitle2')}
          </h1>
          <p className="text-[var(--text-secondary)] text-lg leading-relaxed">
            {t('dashboard.heroSubtitle')}
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex bg-[var(--bg-secondary)] p-1.5 rounded-2xl border border-[var(--border-color)] self-end lg:self-center shadow-sm">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-[var(--bg-primary)] text-[var(--accent)] shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            <LayoutGrid size={20} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-[var(--bg-primary)] text-[var(--accent)] shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            <List size={20} />
          </button>
        </div>
      </div>

      {/* Content Section */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="animate-spin text-[var(--accent)]" size={40} />
          <p className="text-[var(--text-secondary)] font-medium">{t('dashboard.loading')}</p>
        </div>
      ) : error ? (
        <div className="py-20 text-center border border-red-500/20 rounded-2xl bg-red-500/5">
          <p className="text-red-400 font-medium">{error}</p>
        </div>
      ) : filteredTools.length > 0 ? (
        <div className={viewMode === 'grid'
          ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8"
          : "flex flex-col gap-4 sm:gap-6"
        }>
          {filteredTools.map(tool => (
            <ToolCard
              key={tool._id}
              tool={{
                id: tool._id, // Átadjuk az _id-t id-ként a kártyának
                title: tool.title,
                description: tool.description,
                image: tool.image,
                tags: tool.tags,
                isTrending: tool.isTrending
              }}
              viewMode={viewMode}
            />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center border border-dashed border-[var(--border-color)] rounded-2xl bg-[var(--bg-secondary)]">
          <p className="text-[var(--text-secondary)]">{t('dashboard.noTools')}</p>
        </div>
      )}

      {/* Global Footer */}
      <footer className="py-8 border-t border-[var(--border-color)] mt-auto pt-16">
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center gap-4">
          <div className="font-bold text-[var(--text-primary)] tracking-tight italic text-xl">Core Gallery</div>
          <div className="flex items-center gap-6 text-xs font-semibold text-[var(--text-secondary)] tracking-wider uppercase">
            <a href="#" className="hover:text-[var(--accent)] transition-colors">{t('footer.privacy')}</a>
            <a href="#" className="hover:text-[var(--accent)] transition-colors">{t('footer.terms')}</a>
            <a href="#" className="hover:text-[var(--accent)] transition-colors">Twitter</a>
            <a href="#" className="hover:text-[var(--accent)] transition-colors">Discord</a>
          </div>
          <div className="text-[10px] text-[var(--text-secondary)] tracking-widest uppercase mt-4 opacity-50">
            {t('footer.copyright')}
          </div>
        </div>
      </footer>
    </div>
  );
}