import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, Share2 } from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { Article, ArticleCategory } from '../types/marketplace';
import { formatDateDisplay } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';

interface NewsReviewsPageProps {
  selectedArticle: Article | null;
  onSelectArticle: (article: Article | null) => void;
}

const CATEGORIES: ('All' | ArticleCategory)[] = [
  'All',
  'Car Review',
  'Launch',
  'Automotive News',
  'Price Update',
  'Buying Guide',
  'Maintenance',
];

export function NewsReviewsPage({ selectedArticle, onSelectArticle }: NewsReviewsPageProps) {
  const { articles } = useMarketplace();
  const [categoryFilter, setCategoryFilter] = useState<'All' | ArticleCategory>('All');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    return articles.filter((a) => categoryFilter === 'All' || a.category === categoryFilter);
  }, [articles, categoryFilter]);

  if (selectedArticle) {
    const related = articles
      .filter((a) => a.id !== selectedArticle.id)
      .slice(0, 3);

    const handleCopyShare = () => {
      navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    };

    return (
      <div className="bg-white min-h-screen py-8">
        <SeoHead
          title={`${selectedArticle.title} — Move Wheels`}
          description={selectedArticle.summary}
          canonicalPath={`/news/${selectedArticle.slug}`}
        />
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onSelectArticle(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B192C] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All Reviews & News
          </button>

          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mb-3">
            <span className="font-semibold text-[#EA580C]">{selectedArticle.category}</span>
            <span aria-hidden="true">·</span>
            <span>By {selectedArticle.authorName}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDateDisplay(selectedArticle.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {selectedArticle.readTimeMinutes} min read
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B192C] leading-tight text-balance">
            {selectedArticle.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            {selectedArticle.summary}
          </p>

          <div className="mt-6 aspect-[16/9] rounded-2xl overflow-hidden bg-slate-100">
            <img
              src={selectedArticle.coverImage}
              alt={selectedArticle.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="mt-8 prose prose-slate max-w-none text-slate-800 leading-relaxed whitespace-pre-line text-[15px] sm:text-base">
            {selectedArticle.content}
          </div>

          {/* Share Bar */}
          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <span className="text-sm font-semibold text-[#0B192C]">Share this article</span>
            <div className="flex items-center gap-2.5">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(selectedArticle.title + ' - Move Wheels')}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
              >
                WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopyShare}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                {copied ? 'Link Copied' : 'Copy Link'}
              </button>
            </div>
          </div>

          {/* Related Articles */}
          {related.length > 0 && (
            <section className="mt-12 pt-8 border-t border-slate-200">
              <h2 className="font-display text-xl font-bold text-[#0B192C] mb-5">
                Related Automotive Stories
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {related.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectArticle(rel)}
                    className="border border-slate-200 rounded-xl overflow-hidden cursor-pointer hover:border-[#EA580C] transition-colors"
                  >
                    <div className="aspect-[4/3] bg-slate-100">
                      <img
                        src={rel.coverImage}
                        alt={rel.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5">
                      <div className="text-[11px] font-medium text-[#EA580C]">{rel.category}</div>
                      <h3 className="font-display text-sm font-semibold text-[#0B192C] mt-1 line-clamp-2">
                        {rel.title}
                      </h3>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <SeoHead
        title="Car Reviews, Automotive News & Buying Guides — Move Wheels"
        description="Expert car reviews, Pakistani automotive price updates, new car launches, and maintenance guides on Move Wheels."
        canonicalPath="/news"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
            Car Reviews, News & Guides
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Independent road tests, pricing insights, and maintenance guides for Pakistani drivers
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#0B192C] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => (
            <article
              key={article.id}
              onClick={() => onSelectArticle(article)}
              className="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-slate-500 flex items-center gap-1.5 mb-2">
                    <span className="font-semibold text-[#EA580C]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTimeMinutes} min read</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0B192C] leading-snug group-hover:text-[#EA580C] transition-colors">
                    {article.title}
                  </h2>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {article.summary}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{article.authorName}</span>
                  <span>{formatDateDisplay(article.createdAt)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
