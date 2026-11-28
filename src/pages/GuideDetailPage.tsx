import React, { useState, useEffect } from 'react';
import { TRAVEL_GUIDES } from '../data/guidesData';
import { BlogPost } from '../types';
import { subscribeToBlogPosts } from '../services/adminService';
import { ArrowLeft, ArrowRight, Clock, Calendar, Share2, Compass, Sparkles } from 'lucide-react';

interface GuideDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const GuideDetailPage: React.FC<GuideDetailPageProps> = ({ slug, onNavigate }) => {
  const [customPost, setCustomPost] = useState<BlogPost | null>(() => {
    try {
      const cached = localStorage.getItem('mos_blog_posts_cache');
      if (cached) {
        const posts: BlogPost[] = JSON.parse(cached);
        return posts.find(p => (p.slug || p.id) === slug) || null;
      }
    } catch {}
    return null;
  });

  useEffect(() => {
    const unsub = subscribeToBlogPosts((posts) => {
      const found = posts.find(p => (p.slug || p.id) === slug);
      if (found) setCustomPost(found);
    }, false);
    return () => unsub();
  }, [slug]);

  const staticGuide = TRAVEL_GUIDES.find(g => g.slug === slug);

  // Unified Guide Object
  const guide = customPost ? {
    title: customPost.title,
    category: customPost.category || 'Safari Field Notes',
    author: customPost.author || 'Senior Safari Architect',
    publishDate: customPost.publishedAt ? new Date(customPost.publishedAt).toLocaleDateString() : 'Recent',
    readTime: `${customPost.readingTimeMinutes || 4} min read`,
    heroImage: customPost.featuredImage || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=90',
    excerpt: customPost.excerpt,
    content: customPost.content.split('\n\n').filter(Boolean),
    isCustom: true
  } : (staticGuide || TRAVEL_GUIDES[0]);

  return (
    <div className="pt-20 pb-24 bg-[#F7F4ED]">
      {/* Hero Banner */}
      <div className="relative h-[55vh] min-h-[400px] bg-[#20221F] overflow-hidden">
        <img
          src={guide.heroImage}
          alt={guide.title}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        
        <div className="absolute inset-0 flex flex-col justify-between max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10">
          <div>
            <button
              onClick={() => onNavigate('/travel-guides')}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#D9D0C2] hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Travel Guides</span>
            </button>
          </div>

          <div>
            <span className="text-xs uppercase tracking-[0.3em] text-[#B69A68] font-semibold mb-2 flex items-center gap-1.5">
              {(guide as any).isCustom && <Sparkles className="w-3.5 h-3.5 text-[#B69A68]" />}
              <span>{guide.category} · {guide.readTime}</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-light text-[#F7F4ED] mb-3">
              {guide.title}
            </h1>
            <div className="flex items-center gap-4 text-xs text-[#D9D0C2]/80 font-light">
              <span>Published {guide.publishDate}</span>
              <span>·</span>
              <span>By {guide.author}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white p-8 sm:p-12 border border-[#D9D0C2] shadow-sm">
          {guide.excerpt && (
            <p className="text-base sm:text-lg font-serif italic text-[#78634B] leading-relaxed mb-8 pb-6 border-b border-[#D9D0C2]">
              "{guide.excerpt}"
            </p>
          )}

          <div className="space-y-6 text-sm text-[#20221F]/80 leading-relaxed font-light">
            {Array.isArray(guide.content) ? (
              guide.content.map((paragraph, idx) => (
                <p key={idx} className="whitespace-pre-line">{paragraph}</p>
              ))
            ) : (
              <p className="whitespace-pre-line">{guide.content}</p>
            )}
          </div>

          {/* Footer Back Button */}
          <div className="mt-12 pt-8 border-t border-[#D9D0C2] flex items-center justify-between">
            <button
              onClick={() => onNavigate('/travel-guides')}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-[#78634B] hover:text-[#20221F] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Travel Guides</span>
            </button>
            <button
              onClick={() => onNavigate('/plan-trip')}
              className="px-6 py-2.5 bg-[#20221F] hover:bg-[#343C32] text-white text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
            >
              Plan a Custom Safari
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
