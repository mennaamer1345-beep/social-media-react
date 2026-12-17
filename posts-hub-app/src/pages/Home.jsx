import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import PostCard from '../components/PostCard';

export default function Home({ onOpenCreatePost, onEditPost }) {
  const { posts, commentsByPost, currentUser, token, loadingPosts, apiNotice, fetchPosts, deletePost } = useApp();
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');

  const filteredPosts = posts.filter(
    (p) =>
      p.title.includes(search) ||
      p.content.includes(search) ||
      p.category.includes(search) ||
      p.authorName.includes(search)
  );

  const handleDelete = async (postId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنشور؟')) {
      setActionError('');
      const res = await deletePost(postId);
      if (!res.ok) {
        setActionError(res.error);
      }
    }
  };

  return (
    <div>
      <section className="hero-grid-bg py-14 border-b border-white/10">
        <div className="hero-radial-glow" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-[#1e1712] border border-orange-500/30 text-orange-300 text-xs font-semibold px-4 py-1.5 rounded-full mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
            <span>متصل بـ route-posts.routemisr.com</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight mb-4">
            جميع <span className="text-orange-500">المنشورات</span> في مكان واحد
          </h1>
          <p className="text-neutral-400 text-sm sm:text-base max-w-2xl mx-auto mb-8">
            تصفح المنشورات، أضف منشوراً جديداً أو عدّل واحذف منشوراتك، وتفاعل مع التعليقات.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            {currentUser || token ? (
              <button
                onClick={onOpenCreatePost}
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-6 py-3 rounded-full transition-all shadow-lg shadow-orange-500/25"
              >
                <PlusCircle className="w-4 h-4" />
                <span>إضافة منشور جديد</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-6 py-3 rounded-full transition-all"
              >
                <span>سجّل الدخول لإضافة منشور</span>
              </Link>
            )}

            <button
              onClick={fetchPosts}
              className="inline-flex items-center gap-1.5 bg-[#1a1a1a] hover:bg-white/10 border border-white/10 text-neutral-300 text-xs sm:text-sm font-semibold px-4 py-3 rounded-full transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-orange-400" />
              <span>تحديث المنشورات</span>
            </button>
          </div>

          <div className="max-w-md mx-auto relative">
            <Search className="w-4 h-4 text-neutral-400 absolute right-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث في المنشورات أو الكتّاب..."
              className="w-full bg-[#161616] border border-white/10 focus:border-orange-500 rounded-full pr-11 pl-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {apiNotice && (
          <div className="mb-6 bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold px-4 py-3 rounded-xl">
            {apiNotice}
          </div>
        )}

        {actionError && (
          <div className="mb-6 bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold px-4 py-3 rounded-xl">
            {actionError}
          </div>
        )}

        {loadingPosts ? (
          <div className="text-center py-16 text-neutral-400 text-sm">جاري تحميل المنشورات...</div>
        ) : filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => {
              const postCommentsCount = (commentsByPost[post.id] || []).length;
              return (
                <PostCard
                  key={post.id}
                  post={post}
                  commentsCount={postCommentsCount}
                  onEdit={onEditPost}
                  onDelete={handleDelete}
                />
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-[#161616] border border-white/10 rounded-2xl">
            <p className="text-neutral-400 text-sm mb-4">لا توجد منشورات مطابقة للبحث.</p>
            <button
              onClick={() => setSearch('')}
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-5 py-2.5 rounded-full"
            >
              عرض جميع المنشورات
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
