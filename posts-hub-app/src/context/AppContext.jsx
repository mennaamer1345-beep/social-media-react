import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authApi,
  postsApi,
  commentsApi,
  getStoredToken,
  setStoredToken,
  extractTokenFromResponse,
  extractUserFromResponse,
  extractListFromResponse,
  extractSingleItem,
  normalizeUser,
  normalizePost,
  normalizeComment,
  getFallbackData,
} from '../services/api';

const AppContext = createContext();

export function AppProvider({ children }) {
  const fallback = getFallbackData();

  const [posts, setPosts] = useState([]);
  const [commentsByPost, setCommentsByPost] = useState({});
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(getStoredToken);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [apiNotice, setApiNotice] = useState('');

  const fetchCurrentUser = useCallback(async (activeToken) => {
    if (!activeToken) {
      setCurrentUser(null);
      return;
    }
    try {
      const res = await authApi.getProfileData();
      const rawUser = extractUserFromResponse(res);
      if (rawUser) {
        setCurrentUser(normalizeUser(rawUser));
      }
    } catch {
      // Keep token if profile endpoint differs; user can still sign in/up
    }
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      const res = await postsApi.getAllPosts();
      const list = extractListFromResponse(res, ['posts', 'data', 'items']);
      const normalized = list.map(normalizePost);
      setPosts(normalized);
      setApiNotice('');

      const initialComments = {};
      normalized.forEach((p) => {
        if (p.rawComments && p.rawComments.length > 0) {
          initialComments[p.id] = p.rawComments.map((c) => normalizeComment(c, p.id));
        }
      });
      setCommentsByPost((prev) => ({ ...initialComments, ...prev }));
    } catch (err) {
      setPosts(fallback.posts);
      const map = {};
      fallback.comments.forEach((c) => {
        if (!map[c.postId]) map[c.postId] = [];
        map[c.postId].push(c);
      });
      setCommentsByPost(map);
      setApiNotice('تعذر الاتصال الفوري بالسيرفر حالياً، تم عرض بيانات تجريبية محلية مؤقتة.');
    } finally {
      setLoadingPosts(false);
    }
  }, [fallback.posts, fallback.comments]);

  useEffect(() => {
    fetchPosts();
    if (token) {
      fetchCurrentUser(token);
    }
  }, [fetchPosts, fetchCurrentUser, token]);

  const signUp = async ({ name, username, email, password, rePassword, gender, dateOfBirth, bio }) => {
    try {
      const payload = {
        name: name.trim(),
        ...(username?.trim() ? { username: username.trim() } : {}),
        email: email.trim(),
        password,
        rePassword: rePassword || password,
        gender: gender || 'female',
        dateOfBirth: dateOfBirth || '01-01-2000',
        ...(bio?.trim() ? { bio: bio.trim() } : {}),
      };
      const res = await authApi.signup(payload);
      const newToken = extractTokenFromResponse(res);
      if (newToken) {
        setStoredToken(newToken);
        setToken(newToken);
      }
      const rawUser = extractUserFromResponse(res);
      if (rawUser) {
        setCurrentUser(normalizeUser({ ...payload, ...rawUser }));
      } else {
        setCurrentUser(
          normalizeUser({
            name: payload.name,
            username: payload.username || payload.email.split('@')[0],
            email: payload.email,
            bio: payload.bio,
          })
        );
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'تعذر إنشاء الحساب.' };
    }
  };

  const login = async ({ emailOrUsername, password }) => {
    try {
      const input = emailOrUsername.trim();
      const isEmail = input.includes('@');
      const payload = isEmail
        ? { email: input, password }
        : { username: input, email: input, password };

      const res = await authApi.signin(payload);
      const newToken = extractTokenFromResponse(res);
      if (newToken) {
        setStoredToken(newToken);
        setToken(newToken);
      }
      const rawUser = extractUserFromResponse(res);
      if (rawUser) {
        setCurrentUser(normalizeUser(rawUser));
      } else {
        setCurrentUser(
          normalizeUser({
            name: isEmail ? input.split('@')[0] : input,
            username: isEmail ? input.split('@')[0] : input,
            email: isEmail ? input : '',
          })
        );
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'بيانات تسجيل الدخول غير صحيحة.' };
    }
  };

  const logout = () => {
    setStoredToken('');
    setToken('');
    setCurrentUser(null);
  };

  const updateProfile = async ({ name, bio }) => {
    if (!currentUser) return { ok: false, error: 'يجب تسجيل الدخول أولاً.' };
    setCurrentUser((prev) => ({
      ...prev,
      name: name.trim() || prev.name,
      bio: bio.trim(),
    }));
    return { ok: true };
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    try {
      await authApi.changePassword({
        password: currentPassword,
        newPassword,
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'تعذر تغيير كلمة المرور.' };
    }
  };

  const createPost = async ({ title, content, category, image }) => {
    if (!currentUser && !token) {
      return { ok: false, error: 'يرجى تسجيل الدخول أولاً لإضافة منشور.' };
    }
    try {
      const res = await postsApi.createPost({ title, content, category, image });
      const createdRaw = extractSingleItem(res, ['post', 'data']);
      const normalized = normalizePost({
        ...createdRaw,
        title: title.trim(),
        content: content.trim(),
        category: category?.trim() || 'عام',
        authorName: currentUser?.name || 'مستخدم',
        authorAvatar: currentUser?.avatar,
        userId: currentUser?.id,
      });
      setPosts((prev) => [normalized, ...prev]);
      return { ok: true, post: normalized };
    } catch (err) {
      return { ok: false, error: err.message || 'تعذر إضافة المنشور.' };
    }
  };

  const updatePost = async (postId, { title, content, category, image }) => {
    try {
      const res = await postsApi.updatePost(postId, { title, content, category, image });
      const updatedRaw = extractSingleItem(res, ['post', 'data']);
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          const merged = normalizePost({
            ...p,
            ...updatedRaw,
            id: postId,
            title: title.trim(),
            content: content.trim(),
            category: category?.trim() || p.category,
            image: typeof image === 'string' && image.trim() ? image.trim() : p.image,
          });
          return { ...p, ...merged, id: postId };
        })
      );
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'تعذر تعديل المنشور.' };
    }
  };

  const deletePost = async (postId) => {
    try {
      await postsApi.deletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setCommentsByPost((prev) => {
        const copy = { ...prev };
        delete copy[postId];
        return copy;
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'تعذر حذف المنشور.' };
    }
  };

  const fetchCommentsForPost = useCallback(async (postId) => {
    try {
      const res = await commentsApi.getPostComments(postId);
      const list = extractListFromResponse(res, ['comments', 'data', 'items']);
      const normalized = list.map((c) => normalizeComment(c, postId));
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: normalized,
      }));
      return normalized;
    } catch {
      return commentsByPost[postId] || [];
    }
  }, [commentsByPost]);

  const createComment = async (postId, text) => {
    if (!currentUser && !token) {
      return { ok: false, error: 'يرجى تسجيل الدخول لإضافة تعليق.' };
    }
    if (!text.trim()) {
      return { ok: false, error: 'اكتب نص التعليق أولاً.' };
    }
    try {
      const res = await commentsApi.createComment(postId, text.trim());
      const rawComment = extractSingleItem(res, ['comment', 'data']);
      const newComment = normalizeComment(
        {
          ...rawComment,
          content: text.trim(),
          postId,
          userId: currentUser?.id,
          authorName: currentUser?.name || 'مستخدم',
          authorAvatar: currentUser?.avatar,
        },
        postId
      );
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newComment],
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'تعذر إضافة التعليق.' };
    }
  };

  const updateComment = async (postId, commentId, text) => {
    if (!text.trim()) {
      return { ok: false, error: 'نص التعليق لا يمكن أن يكون فارغاً.' };
    }
    try {
      await commentsApi.updateComment(commentId, text.trim());
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: (prev[postId] || []).map((c) =>
          c.id === commentId ? { ...c, text: text.trim() } : c
        ),
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'تعذر تعديل التعليق.' };
    }
  };

  const deleteComment = async (postId, commentId) => {
    try {
      await commentsApi.deleteComment(commentId);
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: (prev[postId] || []).filter((c) => c.id !== commentId),
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'تعذر حذف التعليق.' };
    }
  };

  const allCommentsFlat = Object.values(commentsByPost).flat();

  return (
    <AppContext.Provider
      value={{
        posts,
        commentsByPost,
        comments: allCommentsFlat,
        currentUser,
        token,
        loadingPosts,
        apiNotice,
        fetchPosts,
        fetchCommentsForPost,
        signUp,
        login,
        logout,
        updateProfile,
        changePassword,
        createPost,
        updatePost,
        deletePost,
        createComment,
        updateComment,
        deleteComment,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
