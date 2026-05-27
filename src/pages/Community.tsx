import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Users, Globe, Share2, Plus, Heart, Send, Trash2 } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc, updateDoc, increment, where } from 'firebase/firestore';

export default function Community() {
  const { profile, user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState({ title: '', content: '', category: 'General', duration: 'Permanent' });
  const [isPosting, setIsPosting] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState('General');
  const [activeComments, setActiveComments] = useState<string | null>(null);

  useEffect(() => {
    let q = query(collection(db, 'community_posts'), orderBy('createdAt', 'desc'));
    if (selectedChannel !== 'General') {
      q = query(collection(db, 'community_posts'), where('category', '==', selectedChannel), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snap) => {
      const now = new Date().getTime();
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() } as any))
        .filter(post => {
          if (!post.expiresAt) return true;
          return post.expiresAt.toMillis() > now;
        });
      setPosts(docs);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'community_posts');
    });
    return () => unsubscribe();
  }, [selectedChannel]);

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!user || (profile?.role !== 'admin' && profile?.role !== 'staff')) return;
    setIsPosting(true);
    try {
      let expiresAt: Date | null = null;
      if (newPost.duration !== 'Permanent') {
        expiresAt = new Date();
        const value = parseInt(newPost.duration);
        if (newPost.duration.includes('h')) expiresAt.setHours(expiresAt.getHours() + value);
        if (newPost.duration.includes('d')) expiresAt.setDate(expiresAt.getDate() + value);
      }

      await addDoc(collection(db, 'community_posts'), {
        title: newPost.title,
        content: newPost.content,
        category: newPost.category,
        authorId: user.uid,
        authorName: profile?.displayName || user.email,
        authorRole: profile?.role,
        authorPhoto: profile?.photoURL || '',
        likes: 0,
        replies: 0,
        expiresAt: expiresAt ? expiresAt : null,
        createdAt: serverTimestamp()
      });
      setNewPost({ title: '', content: '', category: 'General', duration: 'Permanent' });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'community_posts');
    } finally {
      setIsPosting(false);
    }
  }

  async function handleLike(postId: string) {
    try {
      await updateDoc(doc(db, 'community_posts', postId), {
        likes: increment(1)
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `community_posts/${postId}`);
    }
  }

  async function handleDelete(postId: string) {
    if (profile?.role !== 'admin') {
      alert('Only administrators can delete community posts.');
      return;
    }
    if (!window.confirm('Delete this information post?')) return;
    try {
      await deleteDoc(doc(db, 'community_posts', postId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `community_posts/${postId}`);
    }
  }

  const handleShare = async (post: any) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.content,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(`${post.title}\n\n${post.content}\n\nShared via YEO Community`);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="py-24 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-20 gap-12">
          <div className="max-w-2xl text-center md:text-left">
            <h1 className="text-5xl font-bold mb-6 text-black dark:text-white">Community Hub</h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 font-medium">
              Connect, collaborate, and share knowledge with thousands of young engineers worldwide.
            </p>
          </div>
          {(profile?.role === 'admin' || profile?.role === 'staff') && (
            <div className="text-xs font-bold text-brand-600 bg-brand-50 dark:bg-brand-900/30 px-6 py-3 rounded-full border border-brand-100 dark:border-brand-800 animate-pulse">
              Staff Posting Enabled
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            <div className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2rem] shadow-sm">
              <h3 className="text-lg font-bold mb-6 italic tracking-tight text-black dark:text-white">Channels</h3>
              <ul className="space-y-4">
                {['General', 'Hardware', 'Software', 'Career', 'Showcase', 'Events'].map(c => (
                  <li key={c}>
                    <button 
                      onClick={() => setSelectedChannel(c)}
                      className={`w-full text-left px-5 py-4 rounded-xl text-sm font-bold transition-all flex items-center justify-between ${
                        selectedChannel === c 
                        ? 'bg-brand-50 shadow-md text-brand-600 dark:bg-brand-900/20' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {c} 
                      {selectedChannel === c && <div className="w-2.5 h-2.5 rounded-full bg-brand-600 animate-pulse" />}
                      {selectedChannel !== c && <div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-600" />}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            
            <div 
              onClick={() => alert("Next Live Networking: May 20th @ 6:00 PM GMT. Zoom link will be shared here!")}
              className="p-8 bg-brand-900 text-white rounded-[2.5rem] shadow-lg relative overflow-hidden cursor-pointer group"
            >
               <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <h3 className="text-lg font-bold">Live Networking</h3>
                  </div>
                  <p className="text-brand-200 text-sm mb-6 font-medium">
                    Join our monthly live networking events to meet industry experts.
                  </p>
                  <button className="w-full py-4 bg-brand-600 text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-brand-500 transition-all hover:scale-[1.02] shadow-xl">
                    View Schedule
                  </button>
               </div>
               < Globe className="absolute -bottom-8 -right-8 w-32 h-32 text-white/10 rotate-12 group-hover:rotate-45 transition-transform duration-1000" />
            </div>
          </div>

          {/* Main List */}
          <div className="lg:col-span-3 space-y-8">
            {/* Admin/Staff Post Form */}
            {(profile?.role === 'admin' || profile?.role === 'staff') && (
              <div className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2.5rem] shadow-sm">
                <h3 className="text-xl font-bold mb-6 dark:text-white">New Information Post</h3>
                <form onSubmit={handleCreatePost} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Title</label>
                       <input required type="text" value={newPost.title} onChange={e => setNewPost({...newPost, title: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold dark:text-white" placeholder="What's the update?" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Category</label>
                       <select value={newPost.category} onChange={e => setNewPost({...newPost, category: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold dark:text-white appearance-none">
                          <option>General</option>
                          <option>Hardware</option>
                          <option>Software</option>
                          <option>Career</option>
                          <option>Events</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Display Duration</label>
                       <select value={newPost.duration} onChange={e => setNewPost({...newPost, duration: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold dark:text-white appearance-none">
                          <option value="Permanent">Permanent</option>
                          <option value="24h">24 Hours</option>
                          <option value="3d">3 Days</option>
                          <option value="7d">1 Week</option>
                       </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Message Content</label>
                    <textarea required rows={4} value={newPost.content} onChange={e => setNewPost({...newPost, content: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium dark:text-white resize-none" placeholder="Share the details with the community..." />
                  </div>
                  <button disabled={isPosting} className="btn-primary py-4 px-10 rounded-2xl w-full md:w-auto justify-center disabled:opacity-50">
                    {isPosting ? 'Posting...' : <><Plus className="w-5 h-5 mr-2" /> Publish Update</>}
                  </button>
                </form>
              </div>
            )}

            {loading ? (
              <div className="py-20 text-center">
                <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400 font-bold">Synchronizing Feed...</p>
              </div>
            ) : posts.length > 0 ? (
              posts.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(i * 0.1, 0.5) }}
                  className="p-10 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[3rem] shadow-sm hover:shadow-xl transition-all group relative"
                >
                  <div className="flex flex-col gap-8">
                    <div className="flex justify-between items-start">
                       <div className="flex items-center gap-4">
                          <img src={post.authorPhoto || `https://ui-avatars.com/api/?name=${post.authorName}&background=random`} className="w-12 h-12 rounded-2xl object-cover shadow-sm" alt="" />
                          <div>
                             <div className="flex items-center gap-2">
                                <span className="font-bold text-black dark:text-white">{post.authorName}</span>
                                <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-tighter ${
                                  post.authorRole === 'admin' ? 'bg-red-50 text-red-600' :
                                  post.authorRole === 'staff' ? 'bg-blue-50 text-blue-600' :
                                  'bg-green-50 text-green-600'
                                }`}>
                                   {post.authorRole}
                                </span>
                             </div>
                             <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                {post.category} • {post.createdAt?.toDate?.().toLocaleDateString() || 'Just now'}
                             </div>
                          </div>
                       </div>
                       {profile?.role === 'admin' && (
                          <button onClick={() => handleDelete(post.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete Post">
                             <Trash2 className="w-5 h-5" />
                          </button>
                       )}
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-3xl font-bold text-black dark:text-white tracking-tight leading-tight">
                        {post.title}
                      </h3>
                      <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed font-medium">
                        {post.content}
                      </p>
                    </div>
                    
                    <div className="pt-8 border-t border-slate-50 dark:border-slate-700/50 flex flex-col gap-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <button onClick={() => handleLike(post.id)} className="flex items-center gap-2 px-6 py-3 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 rounded-2xl font-bold text-sm hover:scale-105 active:scale-95 transition-all">
                            <Heart className="w-5 h-5 fill-current" /> {post.likes}
                          </button>
                          <button 
                            onClick={() => setActiveComments(activeComments === post.id ? null : post.id)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm transition-all ${
                              activeComments === post.id ? 'bg-brand-500 text-white' : 'bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <MessageSquare className="w-5 h-5" /> {post.replies || 0}
                          </button>
                        </div>
                        <button onClick={() => handleShare(post)} className="p-4 bg-slate-100 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 rounded-2xl hover:bg-brand-500 hover:text-white transition-all shadow-sm">
                          <Share2 className="w-6 h-6" />
                        </button>
                      </div>

                      {activeComments === post.id && (
                        <div className="mt-4">
                          <CommentSection postId={post.id} />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-24 text-center bg-white dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-[3rem]">
                 <Globe className="w-20 h-20 text-slate-200 dark:text-slate-700 mx-auto mb-8 animate-pulse" />
                 <h3 className="text-2xl font-bold text-black dark:text-white mb-4">No Updates in {selectedChannel}</h3>
                 <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto">
                    Waiting for admins or staff to share relevant official information with this channel.
                 </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CommentSection({ postId }: { postId: string }) {
  const { profile, user } = useAuth();
  const [comments, setComments] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'community_posts', postId, 'comments'), orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setComments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, [postId]);

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !text.trim()) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'community_posts', postId, 'comments'), {
        text,
        authorId: user.uid,
        authorName: profile?.displayName || user.email,
        authorRole: profile?.role || 'student',
        createdAt: serverTimestamp()
      });
      await updateDoc(doc(db, 'community_posts', postId), {
        replies: increment(1)
      });
      setText('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-[2rem] space-y-6">
       <div className="max-h-60 overflow-y-auto space-y-4 pr-2">
          {comments.map(c => (
            <div key={c.id} className="flex gap-3">
               <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-brand-600">{(c.authorName?.[0] || 'U').toUpperCase()}</span>
               </div>
               <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm flex-grow">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold dark:text-white">{c.authorName}</span>
                    <span className="text-[8px] uppercase font-black text-brand-500">{c.authorRole}</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">{c.text}</p>
               </div>
            </div>
          ))}
          {comments.length === 0 && <p className="text-center py-4 text-xs text-slate-400">No comments yet.</p>}
       </div>
       <form onSubmit={handlePost} className="flex gap-3">
          <input 
            required
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Write a comment..."
            className="flex-grow px-6 py-4 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm dark:text-white"
          />
          <button disabled={loading || !text.trim()} className="p-4 bg-brand-500 text-white rounded-2xl hover:bg-brand-600 disabled:opacity-50 transition-all">
            <Send className="w-5 h-5" />
          </button>
       </form>
    </div>
  );
}
