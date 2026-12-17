import React, { useState, useEffect } from 'react';
import { X, Upload } from 'lucide-react';

export default function PostModal({ isOpen, onClose, onSubmit, initialPost = null }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('عام');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialPost) {
      setTitle(initialPost.title || '');
      setCategory(initialPost.category || 'عام');
      setImageUrl(typeof initialPost.image === 'string' ? initialPost.image : '');
      setImageFile(null);
      setContent(initialPost.content || '');
    } else {
      setTitle('');
      setCategory('عام');
      setImageUrl('');
      setImageFile(null);
      setContent('');
    }
    setError('');
    setSubmitting(false);
  }, [initialPost, isOpen]);

  if (!isOpen) return null;

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('يرجى إدخال عنوان المنشور ومحتواه.');
      return;
    }
    setSubmitting(true);
    setError('');
    const res = await onSubmit({
      title,
      category,
      image: imageFile || imageUrl,
      content,
    });
    setSubmitting(false);
    if (res && !res.ok) {
      setError(res.error || 'حدث خطأ أثناء حفظ المنشور.');
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#181818] border border-white/10 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-extrabold text-white">
            {initialPost ? 'تعديل المنشور' : 'إنشاء منشور جديد'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">عنوان المنشور</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="اكتب عنواناً واضحاً للمنشور..."
              className="w-full bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5">التصنيف</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="مثال: تطوير الويب"
                className="w-full bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5">رفع صورة من الجهاز (اختياري)</label>
              <label className="flex items-center justify-center gap-2 w-full bg-[#111111] border border-dashed border-white/20 hover:border-orange-500 rounded-xl px-3 py-3 text-xs text-neutral-300 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-orange-400" />
                <span className="truncate">{imageFile ? imageFile.name : 'اختيار ملف صورة'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {!imageFile && (
            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5">أو رابط صورة (اختياري)</label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5">محتوى المنشور</label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="اكتب تفاصيل المنشور هنا..."
              className="w-full bg-[#111111] border border-white/10 focus:border-orange-500 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2c2c2c] text-neutral-300 text-sm font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-sm font-bold shadow-lg shadow-orange-500/25"
            >
              {submitting ? 'جاري الحفظ...' : initialPost ? 'حفظ التعديلات' : 'نشر المنشور'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
