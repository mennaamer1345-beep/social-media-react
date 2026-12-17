import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import PostModal from './components/PostModal';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import PostDetails from './pages/PostDetails';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppContent() {
  const { createPost, updatePost } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const handleOpenCreate = () => {
    setEditingPost(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (post) => {
    setEditingPost(post);
    setModalOpen(true);
  };

  const handleSavePost = (formData) => {
    if (editingPost) {
      return updatePost(editingPost.id, formData);
    }
    return createPost(formData);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f0f0f] text-white">
      <Navbar onOpenCreatePost={handleOpenCreate} />
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={<Home onOpenCreatePost={handleOpenCreate} onEditPost={handleOpenEdit} />}
          />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/profile"
            element={<Profile onOpenCreatePost={handleOpenCreate} onEditPost={handleOpenEdit} />}
          />
          <Route path="/posts/:id" element={<PostDetails onEditPost={handleOpenEdit} />} />
        </Routes>
      </main>

      <PostModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingPost(null);
        }}
        onSubmit={handleSavePost}
        initialPost={editingPost}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppContent />
      </BrowserRouter>
    </AppProvider>
  );
}
