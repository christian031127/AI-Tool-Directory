import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';

interface ToolCardProps {
  tool: {
    id: string;
    title: string;
    description: string;
    image: string;
    tags: string[];
    isTrending: boolean;
  };
  viewMode?: 'grid' | 'list';
}

export function ToolCard({ tool, viewMode = 'grid' }: ToolCardProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Navigate to the tool details page when the card is clicked
  const handleClick = () => {
    navigate(`/tool/${tool.id}`);
  };

  // Render list view layout
  if (viewMode === 'list') {
    return (
      <div 
        onClick={handleClick}
        className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-[var(--accent)]/10 hover:-translate-y-1 hover:border-[var(--accent)]/50 transition-all duration-300 group cursor-pointer flex flex-col sm:flex-row shadow-sm active:scale-[0.98]"
      >
        <div className="relative sm:w-64 h-48 sm:h-auto overflow-hidden shrink-0">
          <img 
            src={tool.image} 
            alt={tool.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {tool.isTrending && (
            <div className="absolute top-3 left-3 bg-white/90 dark:bg-black/80 backdrop-blur-md border border-white/20 dark:border-white/10 px-3 py-1 rounded-full text-[10px] font-bold text-[var(--accent)] tracking-wider uppercase shadow-sm">
              {t('tool.trending')}
            </div>
          )}
        </div>
        
        <div className="p-6 flex flex-col flex-1 justify-center">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">{tool.title}</h3>
            <div className="p-1.5 rounded-full bg-[var(--bg-secondary)] group-hover:bg-[var(--accent)] group-hover:text-white text-[var(--text-secondary)] transition-colors shrink-0 ml-4">
              <ArrowUpRight size={16} />
            </div>
          </div>
          
          <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-4 leading-relaxed max-w-3xl">
            {tool.description}
          </p>
          
          <div className="flex flex-wrap gap-2">
            {tool.tags.map((tag, idx) => (
              <span 
                key={idx} 
                className="bg-[var(--bg-secondary)] text-[var(--text-secondary)] text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wider uppercase border border-[var(--border-color)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={handleClick}
      className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-[var(--accent)]/10 hover:-translate-y-1 hover:border-[var(--accent)]/50 transition-all duration-300 group cursor-pointer flex flex-col h-full shadow-sm active:scale-[0.98]"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={tool.image} 
          alt={tool.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {tool.isTrending && (
          <div className="absolute top-3 right-3 bg-white/90 dark:bg-black/80 backdrop-blur-md border border-white/20 dark:border-white/10 px-3 py-1 rounded-full text-[10px] font-bold text-[var(--accent)] tracking-wider uppercase shadow-sm">
            {t('tool.trending')}
          </div>
        )}
      </div>
      
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">{tool.title}</h3>
          <div className="p-1.5 rounded-full bg-[var(--bg-secondary)] group-hover:bg-[var(--accent)] group-hover:text-white text-[var(--text-secondary)] transition-colors">
            <ArrowUpRight size={16} />
          </div>
        </div>
        
        <p className="text-sm text-[var(--text-secondary)] line-clamp-3 mb-6 flex-1 leading-relaxed">
          {tool.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mt-auto">
          {tool.tags.map((tag, idx) => (
            <span 
              key={idx} 
              className="bg-[var(--bg-secondary)] text-[var(--text-secondary)] text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wider uppercase border border-[var(--border-color)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

