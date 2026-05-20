import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { iconMap } from '../data/mockData';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowLeft, ExternalLink, Zap, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import axios from 'axios';

interface Tool {
  _id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  icon: string;
  url: string;
  tags: string[];
  isTrending: boolean;
}

export function ToolDetailsView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [tool, setTool] = useState<Tool | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchToolDetails = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`http://localhost:5000/api/tools/${id}`);
        setTool(response.data);
        setError(false);
      } catch (err) {
        console.error("Error fetching tool details:", err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchToolDetails();
  }, [id]);

  // Loading state UI
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="animate-spin text-[var(--accent)]" size={40} />
        <p className="text-[var(--text-secondary)]">{t('tool.loadingDetails')}</p>
      </div>
    );
  }

  // Error or Not Found state UI
  if (error || !tool) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-4">
          {error ? t('tool.errorConnecting') : t('tool.notFound')}
        </h2>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2 bg-[var(--accent)] text-white rounded-xl active:scale-95 transition-transform"
        >
          {t('tool.backToDirectory')}
        </button>
      </div>
    );
  }

  // Map icon name to component
  const Icon = iconMap[tool.icon || 'Zap'] || Zap;

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-8 transition-colors group"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-medium">{t('tool.backToDirectory')}</span>
      </motion.button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column - Image & Meta */}
        <div className="lg:col-span-5 space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-square rounded-3xl overflow-hidden border border-[var(--border-color)] shadow-xl"
          >
            <img
              src={tool.image}
              alt={tool.title}
              className="w-full h-full object-cover"
            />
          </motion.div>

          <div className="bg-[var(--bg-secondary)] rounded-2xl p-6 border border-[var(--border-color)] space-y-4">
            <div>
              <h4 className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-2">{t('tool.category')}</h4>
              <div className="flex items-center gap-2 text-[var(--text-primary)]">
                <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                  <Icon size={16} />
                </div>
                <span className="font-semibold">{t(`category.${tool.category}` as any)}</span>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-2">{t('tool.tags')}</h4>
              <div className="flex flex-wrap gap-2">
                {tool.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="bg-[var(--bg-primary)] text-[var(--text-secondary)] text-[10px] font-bold px-2.5 py-1 rounded-md tracking-wider uppercase border border-[var(--border-color)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Info */}
        <div className="lg:col-span-7 flex flex-col">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg">
                <Icon size={24} strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-[var(--text-primary)] tracking-tight">{tool.title}</h1>
                {tool.isTrending && (
                  <span className="inline-block mt-1 text-[10px] font-bold text-[var(--accent)] uppercase tracking-widest">
                    {t('tool.trending')}
                  </span>
                )}
              </div>
            </div>

            <div className="prose prose-slate dark:prose-invert max-w-none">
              <p className="text-xl text-[var(--text-secondary)] leading-relaxed mb-8">
                {tool.description}
              </p>

              <div className="space-y-4 text-[var(--text-secondary)]">
                <p>
                  {t('tool.descriptionGeneric1').replace('{category}', t(`category.${tool.category}` as any))}
                </p>
                <p>
                  {t('tool.descriptionGeneric2')}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-12"
          >
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 w-full sm:w-auto px-8 py-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold rounded-2xl transition-all active:scale-95 shadow-lg shadow-[var(--accent)]/25 group"
            >
              <span>{t('tool.tryTool')}</span>
              <ExternalLink size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </a>
          </motion.div>
        </div>
      </div>
    </div>
  );
}