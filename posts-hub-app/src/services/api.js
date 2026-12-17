import initialData from '../data/initialData.json';

export const API_URL = 'https://route-posts.routemisr.com';
export const TOKEN_KEY = 'route_posts_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function buildAuthHeaders(isFormData = false) {
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getStoredToken();
  if (token) {
    headers['token'] = token;
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function safeRequest(path, options = {}) {
  const url = `${API_URL}${path}`;
  const response = await fetch(url, options);
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      (typeof data === 'string' ? data : '') ||
      `فشل الطلب (رمز الحالة ${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export function extractTokenFromResponse(res) {
  return (
    res?.token ||
    res?.data?.token ||
    res?.accessToken ||
    res?.data?.accessToken ||
    ''
  );
}

export function extractUserFromResponse(res) {
  return res?.user || res?.data?.user || res?.data || null;
}

export function extractListFromResponse(res, keys = ['posts', 'comments', 'data', 'items']) {
  if (Array.isArray(res)) return res;
  for (const k of keys) {
    if (Array.isArray(res?.[k])) return res[k];
    if (Array.isArray(res?.data?.[k])) return res.data[k];
  }
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

export function extractSingleItem(res, keys = ['post', 'comment', 'user', 'data']) {
  if (!res) return null;
  for (const k of keys) {
    if (res[k] && typeof res[k] === 'object' && !Array.isArray(res[k])) {
      return res[k];
    }
    if (res.data?.[k] && typeof res.data[k] === 'object' && !Array.isArray(res.data[k])) {
      return res.data[k];
    }
  }
  if (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
    return res.data;
  }
  return res;
}

export const authApi = {
  signup: (payload) =>
    safeRequest('/users/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  signin: (payload) =>
    safeRequest('/users/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  getProfileData: () =>
    safeRequest('/users/profile-data', {
      method: 'GET',
      headers: buildAuthHeaders(false),
    }),

  changePassword: (payload) =>
    safeRequest('/users/change-password', {
      method: 'PATCH',
      headers: buildAuthHeaders(false),
      body: JSON.stringify(payload),
    }),
};

export const postsApi = {
  getAllPosts: () =>
    safeRequest('/posts', {
      method: 'GET',
      headers: buildAuthHeaders(false),
    }),

  getPostById: (postId) =>
    safeRequest(`/posts/${postId}`, {
      method: 'GET',
      headers: buildAuthHeaders(false),
    }),

  createPost: ({ title, content, category, image }) => {
    const bodyText = title && !content.includes(title) ? `${title}\n\n${content}` : content;
    const formData = new FormData();
    formData.append('body', bodyText);
    if (title) formData.append('title', title);
    if (category) formData.append('category', category);
    if (image instanceof File) {
      formData.append('image', image);
    } else if (typeof image === 'string' && image.trim()) {
      formData.append('image', image.trim());
    }

    return safeRequest('/posts', {
      method: 'POST',
      headers: buildAuthHeaders(true),
      body: formData,
    });
  },

  updatePost: (postId, { title, content, category, image }) => {
    const bodyText = title && !content.includes(title) ? `${title}\n\n${content}` : content;
    const isFile = image instanceof File;
    if (isFile) {
      const formData = new FormData();
      formData.append('body', bodyText);
      if (title) formData.append('title', title);
      if (category) formData.append('category', category);
      formData.append('image', image);
      return safeRequest(`/posts/${postId}`, {
        method: 'PUT',
        headers: buildAuthHeaders(true),
        body: formData,
      });
    }

    return safeRequest(`/posts/${postId}`, {
      method: 'PUT',
      headers: buildAuthHeaders(false),
      body: JSON.stringify({
        body: bodyText,
        title,
        category,
        ...(typeof image === 'string' && image.trim() ? { image: image.trim() } : {}),
      }),
    });
  },

  deletePost: (postId) =>
    safeRequest(`/posts/${postId}`, {
      method: 'DELETE',
      headers: buildAuthHeaders(false),
    }),
};

export const commentsApi = {
  getPostComments: (postId) =>
    safeRequest(`/posts/${postId}/comments`, {
      method: 'GET',
      headers: buildAuthHeaders(false),
    }),

  createComment: (postId, content) =>
    safeRequest('/comments', {
      method: 'POST',
      headers: buildAuthHeaders(false),
      body: JSON.stringify({ content, post: postId }),
    }),

  updateComment: (commentId, content) =>
    safeRequest(`/comments/${commentId}`, {
      method: 'PUT',
      headers: buildAuthHeaders(false),
      body: JSON.stringify({ content }),
    }),

  deleteComment: (commentId) =>
    safeRequest(`/comments/${commentId}`, {
      method: 'DELETE',
      headers: buildAuthHeaders(false),
    }),
};

export function normalizeUser(rawUser = {}) {
  const id = rawUser._id || rawUser.id || '';
  const name = rawUser.name || rawUser.username || 'مستخدم';
  const username = rawUser.username || (rawUser.email ? rawUser.email.split('@')[0] : 'user');
  return {
    id,
    name,
    username,
    email: rawUser.email || '',
    bio: rawUser.bio || 'عضو في منصة المنشورات.',
    avatar:
      rawUser.photo ||
      rawUser.avatar ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  };
}

export function normalizePost(rawPost = {}) {
  const creator = rawPost.user || rawPost.author || rawPost.createdBy || {};
  const rawBody = rawPost.body || rawPost.content || '';
  const lines = rawBody.split('\n').map((l) => l.trim()).filter(Boolean);
  const derivedTitle = rawPost.title || lines[0] || 'منشور جديد';
  const derivedContent = rawPost.content || (lines.length > 1 ? lines.slice(1).join('\n') : rawBody);

  return {
    id: rawPost._id || rawPost.id || `p-${Date.now()}`,
    userId: creator._id || creator.id || rawPost.userId || '',
    authorName: creator.name || creator.username || rawPost.authorName || 'مستخدم',
    authorAvatar:
      creator.photo ||
      creator.avatar ||
      rawPost.authorAvatar ||
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    title: derivedTitle,
    content: derivedContent,
    category: rawPost.category || 'عام',
    image: rawPost.image || rawPost.photo || '',
    createdAt: rawPost.createdAt
      ? new Date(rawPost.createdAt).toLocaleDateString('ar-EG', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : 'اليوم',
    rawComments: Array.isArray(rawPost.comments) ? rawPost.comments : [],
  };
}

export function normalizeComment(rawComment = {}, fallbackPostId = '') {
  const creator = rawComment.commentCreator || rawComment.user || rawComment.author || {};
  return {
    id: rawComment._id || rawComment.id || `c-${Date.now()}`,
    postId: rawComment.post?._id || rawComment.post || rawComment.postId || fallbackPostId,
    userId: creator._id || creator.id || rawComment.userId || '',
    authorName: creator.name || creator.username || rawComment.authorName || 'مستخدم',
    authorAvatar:
      creator.photo ||
      creator.avatar ||
      rawComment.authorAvatar ||
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    text: rawComment.content || rawComment.text || rawComment.body || '',
    createdAt: rawComment.createdAt
      ? new Date(rawComment.createdAt).toLocaleDateString('ar-EG', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : 'الآن',
  };
}

export function getFallbackData() {
  return initialData;
}
