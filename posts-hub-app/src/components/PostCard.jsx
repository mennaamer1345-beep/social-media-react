import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Edit3, Trash2, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function PostCard({ post, commentsCount, onEdit, onDelete }) {
  const { currentUser } = useApp();
  const isOwner = currentUser && currentUser.id === post.userId;

  return (
    <article className="bg-[#161616] border border-white/10 hover:border-orange-500/40 rounded-2xl overflow-hidden flex flex-col justify-between transition-all group">
      <div>
        {post.image && (
          <Link to={`/posts/${post.id}`} className="block relative h-48 overflow-hidden">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span className="absolute top-3.5 right-3.5 bg-black/75 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/10">
              {post.category}
            </span>
          </Link>
        )}

        <div className="p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <img
                src={post.authorAvatar}
                alt={post.authorName}
                className="w-9 h-9 rounded-full object-cover border border-white/10"
              />
              <div>
                <p className="text-xs font-bold text-white">{post.authorName}</p>
                <p className="text-[11px] text-neutral-400">{post.createdAt}</p>
              </div>
            </div>

            {isOwner && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onEdit(post)}
                  title="تعديل المنشور"
                  className="p-2 rounded-lg text-neutral-400 hover:text-orange-400 hover:bg-white/5 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(post.id)}
                  title="حذف المنشور"
                  className="p-2 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <Link to={`/posts/${post.id}`}>
            <h3 className="text-lg font-extrabold text-white group-hover:text-orange-400 transition-colors leading-snug mb-2.5">
              {post.title}
            </h3>
          </Link>

          <p className="text-neutral-400 text-sm leading-relaxed line-clamp-3">
            {post.content}
          </p>
        </div>
      </div>

      <div className="px-6 pb-5 pt-3 border-t border-white/5 flex items-center justify-between">
        <Link
          to={`/posts/${post.id}`}
          className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-orange-400 transition-colors"
        >
          <MessageSquare className="w-4 h-4 text-orange-500" />
          <span>{commentsCount} تعليق</span>
        </Link>

        <Link
          to={`/posts/${post.id}`}
          className="inline-flex items-center gap-1 text-orange-500 hover:text-orange-400 text-xs font-bold"
        >
          <span>التفاصيل والتعليقات</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}
