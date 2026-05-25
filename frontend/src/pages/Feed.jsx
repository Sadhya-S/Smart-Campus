import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineHeart, HiHeart, HiOutlineChatAlt, HiOutlineShare, HiOutlineDotsHorizontal, HiOutlinePlus, HiX, HiOutlineSpeakerphone } from 'react-icons/hi';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const API = (() => {
  const url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return url.endsWith('/api') ? url : `${url}/api`;
})();

const Feed = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newPost, setNewPost] = useState({ content: '', type: 'general', clubId: '' });
  const [myClubs, setMyClubs] = useState([]);

  const fetchPosts = async () => {
    try {
      const res = await fetch(`${API}/posts`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      toast.error('Failed to load feed');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyClubs = async () => {
    try {
      const res = await fetch(`${API}/clubs/my-club`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (data) setMyClubs([data]);
    } catch (err) { }
  };

  useEffect(() => {
    fetchPosts();
    if (user?.role === 'admin' || user?.role === 'superadmin') fetchMyClubs();
  }, []);

  const handleLike = async (postId) => {
    try {
      const res = await fetch(`${API}/posts/${postId}/like`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const updatedPost = await res.json();
        setPosts(posts.map(p => p._id === postId ? { ...p, likes: updatedPost.likes } : p));
      }
    } catch (err) { }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.clubId) return toast.error('Please select a club');

    try {
      const res = await fetch(`${API}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newPost)
      });

      if (res.ok) {
        toast.success('Post shared!');
        setShowCreate(false);
        setNewPost({ content: '', type: 'general', clubId: '' });
        fetchPosts();
      }
    } catch (err) {
      toast.error('Failed to share post');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-black text-white">Campus Feed</h1>
          <p className="text-slate-500 font-medium">Real-time updates from clubs and societies.</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'superadmin') && (
          <button
            onClick={() => setShowCreate(true)}
            className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/25 hover:scale-110 transition-all"
          >
            <HiOutlinePlus className="text-2xl" />
          </button>
        )}
      </div>

      <div className="space-y-8">
        {loading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="glass-card p-6 space-y-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/5"></div>
                <div className="space-y-2">
                  <div className="h-3 w-24 bg-white/5 rounded"></div>
                  <div className="h-2 w-16 bg-white/5 rounded"></div>
                </div>
              </div>
              <div className="h-20 bg-white/5 rounded-xl"></div>
            </div>
          ))
        ) : (
          posts.map(post => (
            <motion.div
              key={post._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card group"
            >
              {/* Post Header */}
              <div className="p-6 pb-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-white shadow-lg overflow-hidden">
                    {post.club?.logo ? <img src={post.club.logo} alt="" className="w-full h-full object-cover" /> : post.club?.name?.[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-white group-hover:text-primary transition-colors">{post.club?.name}</h3>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="text-primary">{post.type}</span>
                    </div>
                  </div>
                </div>
                <button className="text-slate-500 hover:text-white transition-colors">
                  <HiOutlineDotsHorizontal />
                </button>
              </div>

              {/* Post Content */}
              <div className="px-6 py-4">
                <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                {/* {post.type === 'achievement' && (
                  // <div className="mt-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3 text-amber-500">
                  //   //<HiOutlineTrophy className="text-2xl" />
                  //   <span className="text-xs font-bold uppercase tracking-widest">Club Achievement</span>
                  // </div>
                )} */}
              </div>

              {/* Interaction Bar */}
              <div className="px-6 py-4 border-t border-white/5 flex items-center gap-6">
                <button
                  onClick={() => handleLike(post._id)}
                  className={`flex items-center gap-2 text-sm font-bold transition-all ${post.likes?.includes(user?._id) ? 'text-red-500' : 'text-slate-500 hover:text-white'}`}
                >
                  {post.likes?.includes(user?._id) ? <HiHeart className="text-xl" /> : <HiOutlineHeart className="text-xl" />}
                  <span>{post.likes?.length || 0}</span>
                </button>
                <button className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-white transition-all">
                  <HiOutlineChatAlt className="text-xl" />
                  <span>{post.comments?.length || 0}</span>
                </button>
                <button className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-white transition-all ml-auto">
                  <HiOutlineShare className="text-xl" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Create Post Modal */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowCreate(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-xl bg-[#11111a] border border-white/5 p-8 rounded-3xl shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-white">New Shoutout</h2>
                <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white"><HiX className="text-2xl" /></button>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-500">Posting as</label>
                  <select
                    required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary appearance-none"
                    value={newPost.clubId} onChange={e => setNewPost({ ...newPost, clubId: e.target.value })}
                  >
                    <option value="" disabled className="bg-[#11111a]">Select Club</option>
                    {myClubs.map(c => (
                      <option key={c._id} value={c._id} className="bg-[#11111a]">{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-500">Post Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['general', 'announcement', 'achievement'].map(type => (
                      <button
                        key={type} type="button"
                        onClick={() => setNewPost({ ...newPost, type })}
                        className={`py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border transition-all ${newPost.type === type ? 'bg-primary border-primary text-white' : 'bg-white/5 border-white/10 text-slate-500 hover:bg-white/10'
                          }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-500">Content</label>
                  <textarea
                    required rows="5" placeholder="What's happening in your club?"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary resize-none transition-all"
                    value={newPost.content} onChange={e => setNewPost({ ...newPost, content: e.target.value })}
                  />
                </div>

                <button
                  className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-lg hover:bg-primary/80 transition-all shadow-lg shadow-primary/20"
                >
                  Share Shoutout
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Feed;
