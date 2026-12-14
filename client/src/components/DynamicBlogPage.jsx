import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';

export default function DynamicBlogPage({ slug, onGoHome }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setLoading(true);
    fetch(`/api/public/blog/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        setPost(data.item);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      })
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!post) return;
    document.title = post.metaTitle || `${post.title} | North Hindi Pandit`;
  }, [post]);

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-16 text-sm text-slate-500">Loading article...</div>;
  if (!post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#400A15]">Article Not Found</h1>
        <button type="button" onClick={onGoHome} className="px-4 py-2 rounded-lg bg-[#800020] text-white text-sm">
          ← Back to Home
        </button>
      </div>
    );
  }

  return (
    <article className="bg-[#FAF7F2] py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#C59A4E]/25 shadow-md overflow-hidden">
        {post.coverImage && <img src={post.coverImage} alt={post.title} className="w-full h-64 object-cover" />}
        <div className="p-6 sm:p-8 space-y-5">
          <button type="button" onClick={onGoHome} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#800020] hover:underline">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#400A15]" style={{ fontFamily: 'var(--font-serif)' }}>
            {post.title}
          </h1>
          <div className="prose max-w-none text-slate-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: post.content || '' }} />
        </div>
      </div>
    </article>
  );
}
