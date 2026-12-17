import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Lock, FileText, PlusCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import PostCard from '../components/PostCard';

export default function Profile({ onOpenCreatePost, onEditPost }) {
  const { currentUser, token, posts, commentsByPost, updateProfile, changePassword, deletePost } = useApp();

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [profileMsg, setProfileMsg] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passMsg, setPassMsg] = useState(null);
  const [submittingPass, setSubmittingPass] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setBio(currentUser.bio || '');
    }
  }, [currentUser]);

  if (!currentUser && !token) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-white mb-3">أنت غير مسجل الدخول</h1>
        <p className="text-neutral-400 text-sm mb-6">
          سجّل الدخول لعرض ملفك الشخصي، إدارة منشوراتك، وتغيير كلمة المرور.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            to="/login"
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-6 py-3 rounded-full"
          >
            تسجيل الدخول
          </Link>
          <Link
            to="/signup"
            className="bg-[#1b1b1b] hover:bg-white/10 border border-white/10 text-white font-bold text-sm px-6 py-3 rounded-full"
          >
            إنشاء حساب
          </Link>
        </div>
      </div>
    );
  }

  const displayUser = currentUser || {
    id: '',
    name: 'مستخدم مسجل',
    username: 'user',
    email: '',
    bio: 'عضو في منصة المنشورات.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  };

  const userPosts = currentUser?.id
    ? posts.filter((p) => String(p.userId) === String(currentUser.id))
    : [];

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const res = await updateProfile({ name, bio });
    if (res.ok) {
      setProfileMsg({ type: 'success', text: 'تم تحديث بيانات الملف الشخصي بنجاح.' });
    } else {
      setProfileMsg({ type: 'error', text: res.error });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPassMsg({ type: 'error', text: 'تأكيد كلمة المرور الجديدة غير متطابق.' });
      return;
    }
    setSubmittingPass(true);
    setPassMsg(null);
    const res = await changePassword({ currentPassword, newPassword });
    setSubmittingPass(false);
    if (res.ok) {
      setPassMsg({ type: 'success', text: 'تم تغيير كلمة المرور بنجاح.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setPassMsg({ type: 'error', text: res.error });
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنشور؟')) {
      await deletePost(postId);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="bg-[#161616] border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-right">
          <img
            src={displayUser.avatar}
            alt={displayUser.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-orange-500"
          />
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">{displayUser.name}</h1>
            <p className="text-xs text-orange-400 font-semibold mb-2">
              @{displayUser.username} {displayUser.email ? `• ${displayUser.email}` : ''}
            </p>
            <p className="text-neutral-400 text-sm max-w-xl">{displayUser.bio}</p>
          </div>
        </div>

        <button
          onClick={onOpenCreatePost}
          className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-6 py-3 rounded-full shadow-lg shadow-orange-500/25 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>منشور جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form
          onSubmit={handleProfileSave}
          className="bg-[#161616] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <User className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-extrabold text-white">تعديل البيانات الشخصية</h2>
          </div>

          {profileMsg && (
            <div
              className={`flex items-center gap-2 text-xs font-semibold px-4 py-3 rounded-xl border ${
                profileMsg.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/15 border-red-500/30 text-red-400'
              }`}
            >
              {profileMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">الاسم الكامل</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">النبذة التعريفية</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors"
          >
            حفظ بيانات الملف الشخصي
          </button>
        </form>

        <form
          onSubmit={handlePasswordChange}
          className="bg-[#161616] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-extrabold text-white">تغيير كلمة المرور</h2>
          </div>

          {passMsg && (
            <div
              className={`flex items-center gap-2 text-xs font-semibold px-4 py-3 rounded-xl border ${
                passMsg.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/15 border-red-500/30 text-red-400'
              }`}
            >
              {passMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{passMsg.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">كلمة المرور الحالية</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">كلمة المرور الجديدة</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">تأكيد كلمة المرور الجديدة</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submittingPass}
            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors"
          >
            {submittingPass ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
          </button>
        </form>
      </div>

      <section>
        <div className="flex items-center gap-2 mb-6">
          <FileText className="w-5 h-5 text-orange-500" />
          <h2 className="text-2xl font-extrabold text-white">منشوراتي ({userPosts.length})</h2>
        </div>

        {userPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userPosts.map((post) => {
              const count = (commentsByPost[post.id] || []).length;
              return (
                <PostCard
                  key={post.id}
                  post={post}
                  commentsCount={count}
                  onEdit={onEditPost}
                  onDelete={handleDeletePost}
                />
              );
            })}
          </div>
        ) : (
          <div className="bg-[#161616] border border-white/10 rounded-2xl p-10 text-center">
            <p className="text-neutral-400 text-sm mb-4">لم تقم بإضافة أي منشورات بعد.</p>
            <button
              onClick={onOpenCreatePost}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-5 py-2.5 rounded-full"
            >
              أضف أول منشور
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
