import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowRight, MessageSquare, Send, Edit3, Trash2, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function PostDetails({ onEditPost }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    posts,
    commentsByPost,
    currentUser,
    token,
    fetchCommentsForPost,
    deletePost,
    createComment,
    updateComment,
    deleteComment,
  } = useApp();

  const post = posts.find((p) => String(p.id) === String(id));
  const postComments = commentsByPost[id] || [];

  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    if (id) {
      fetchCommentsForPost(id);
    }
  }, [id, fetchCommentsForPost]);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-white mb-4">المنشور غير موجود</h1>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-6 py-3 rounded-full"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </Link>
      </div>
    );
  }

  const isPostOwner = Boolean(currentUser && post.userId && String(currentUser.id) === String(post.userId));

  const handleDeletePost = async () => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنشور؟')) {
      const res = await deletePost(post.id);
      if (res.ok) {
        navigate('/');
      } else {
        setCommentError(res.error);
      }
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    setSubmittingComment(true);
    setCommentError('');
    const res = await createComment(post.id, commentText);
    setSubmittingComment(false);
    if (!res.ok) {
      setCommentError(res.error);
      return;
    }
    setCommentText('');
  };

  const startEditComment = (comment) => {
    setEditingCommentId(comment.id);
    setEditingText(comment.text);
  };

  const saveEditComment = async (commentId) => {
    const res = await updateComment(post.id, commentId, editingText);
    if (res.ok) {
      setEditingCommentId(null);
      setEditingText('');
    } else {
      setCommentError(res.error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    const res = await deleteComment(post.id, commentId);
    if (!res.ok) {
      setCommentError(res.error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-neutral-400 hover:text-orange-400 text-sm font-semibold mb-6 transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة إلى جميع المنشورات</span>
      </Link>

      <article className="bg-[#161616] border border-white/10 rounded-3xl overflow-hidden mb-10">
        {post.image && (
          <img
            src={post.image}
            alt={post.title}
            className="w-full max-h-[420px] object-cover"
          />
        )}

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <img
                src={post.authorAvatar}
                alt={post.authorName}
                className="w-11 h-11 rounded-full object-cover border border-white/10"
              />
              <div>
                <p className="text-sm font-bold text-white">{post.authorName}</p>
                <p className="text-xs text-neutral-400">
                  {post.createdAt} • <span className="text-orange-400">{post.category}</span>
                </p>
              </div>
            </div>

            {isPostOwner && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onEditPost(post)}
                  className="inline-flex items-center gap-1.5 bg-[#222222] hover:bg-orange-500/20 text-orange-400 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>
                <button
                  onClick={handleDeletePost}
                  className="inline-flex items-center gap-1.5 bg-[#222222] hover:bg-red-500/20 text-red-400 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-5">
            {post.title}
          </h1>

          <p className="text-neutral-300 text-base leading-loose whitespace-pre-line">
            {post.content}
          </p>
        </div>
      </article>

      <section className="bg-[#161616] border border-white/10 rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-6">
          <MessageSquare className="w-5 h-5 text-orange-500" />
          <h2 className="text-xl font-extrabold text-white">
            التعليقات ({postComments.length})
          </h2>
        </div>

        {commentError && (
          <div className="mb-4 bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold px-4 py-3 rounded-xl">
            {commentError}
          </div>
        )}

        {currentUser || token ? (
          <form onSubmit={handleAddComment} className="mb-8 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="اكتب تعليقك هنا..."
                className="flex-1 bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingComment}
                className="inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{submittingComment ? 'جاري الإرسال...' : 'إضافة تعليق'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-[#111111] border border-white/10 rounded-xl p-4 mb-8 text-sm text-neutral-400 flex items-center justify-between gap-4">
            <span>سجّل الدخول لتتمكن من إضافة تعليق.</span>
            <Link to="/login" className="text-orange-400 font-bold hover:underline shrink-0">
              تسجيل الدخول
            </Link>
          </div>
        )}

        {postComments.length > 0 ? (
          <div className="space-y-4">
            {postComments.map((comment) => {
              const isCommentOwner = Boolean(
                currentUser && comment.userId && String(currentUser.id) === String(comment.userId)
              );
              const isEditing = editingCommentId === comment.id;

              return (
                <div
                  key={comment.id}
                  className="bg-[#111111] border border-white/10 rounded-2xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={comment.authorAvatar}
                        alt={comment.authorName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">{comment.authorName}</p>
                        <p className="text-[11px] text-neutral-500">{comment.createdAt}</p>
                      </div>
                    </div>

                    {isCommentOwner && !isEditing && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEditComment(comment)}
                          title="تعديل التعليق"
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-orange-400 hover:bg-white/5"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          title="حذف التعليق"
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-white/5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="flex-1 bg-[#181818] border border-orange-500/50 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                      />
                      <button
                        onClick={() => saveEditComment(comment.id)}
                        className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                        title="حفظ"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingCommentId(null)}
                        className="p-2 rounded-xl bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                        title="إلغاء"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-neutral-300 text-sm leading-relaxed pr-10">
                      {comment.text}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-neutral-400 text-sm text-center py-6">
            لا توجد تعليقات على هذا المنشور بعد. كن أول من يعلق!
          </p>
        )}
      </section>
    </div>
  );
}
