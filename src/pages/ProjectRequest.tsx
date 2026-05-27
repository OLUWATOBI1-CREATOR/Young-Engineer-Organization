import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, orderBy, onSnapshot, doc } from 'firebase/firestore';
import { Send, Search, CheckCircle, Clock, MessageSquare, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ProjectRequest() {
  const [activeTab, setActiveTab] = useState<'submit' | 'track'>('submit');
  const [formData, setFormData] = useState({ name: '', email: '', serviceType: 'Web Development', description: '' });
  const [trackingId, setTrackingId] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState<any[]>([]);

  // Random tracking ID generator
  const generateTrackingId = () => {
    return 'YEO-' + Math.random().toString(36).substr(2, 6).toUpperCase();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const tId = generateTrackingId();
    try {
      await addDoc(collection(db, 'project_requests'), {
        ...formData,
        trackingId: tId,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      alert(`Request submitted successfully! Your tracking ID is: ${tId}. Please save it.`);
      setFormData({ name: '', email: '', serviceType: 'Web Development', description: '' });
      setTrackingId(tId);
      setActiveTab('track');
      handleSearch(tId);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'project_requests');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (idToSearch?: string) => {
    const id = idToSearch || trackingId;
    if (!id) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'project_requests'), where('trackingId', '==', id));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const data = { id: snap.docs[0].id, ...snap.docs[0].data() };
        setSearchResult(data);
        // Subscribe to messages
        const msgQ = query(collection(db, 'project_requests', data.id, 'messages'), orderBy('createdAt', 'asc'));
        onSnapshot(msgQ, (mSnap) => {
          setMessages(mSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        });
      } else {
        alert('Tracking ID not found.');
        setSearchResult(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !searchResult) return;
    try {
      await addDoc(collection(db, 'project_requests', searchResult.id, 'messages'), {
        text: chatMessage,
        sender: 'customer',
        senderName: searchResult.name,
        createdAt: serverTimestamp(),
      });
      setChatMessage('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6 min-h-screen">
       <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 italic tracking-tight text-black dark:text-white">Project Portal</h1>
          <p className="text-black dark:text-slate-300 font-bold tracking-wide">Request a new service or track your ongoing project with YEO.</p>
       </div>

       <div className="flex justify-center mb-12">
          <div className="bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 flex gap-2 shadow-sm">
             <button onClick={() => setActiveTab('submit')} className={`px-8 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'submit' ? 'bg-brand-900 text-white shadow-xl' : 'text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white'}`}>Request Service</button>
             <button onClick={() => setActiveTab('track')} className={`px-8 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === 'track' ? 'bg-brand-900 text-white shadow-xl' : 'text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white'}`}>Track Project</button>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {activeTab === 'submit' ? (
            <div className="lg:col-span-8 lg:col-start-3">
               <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 md:p-12 border border-slate-200 dark:border-slate-800 shadow-xl">
                  <form onSubmit={handleSubmit} className="space-y-8">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className="text-[11px] font-black uppercase tracking-widest text-black dark:text-white ml-4">Your Name</label>
                           <input required type="text" placeholder="John Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600" />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[11px] font-black uppercase tracking-widest text-black dark:text-white ml-4">Email Address</label>
                           <input required type="email" placeholder="john@example.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600" />
                        </div>
                     </div>
                     <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase tracking-widest text-black dark:text-white ml-4">Service Category</label>
                        <select value={formData.serviceType} onChange={e => setFormData({...formData, serviceType: e.target.value})} className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white appearance-none">
                           <option value="Web Development">Web Development</option>
                           <option value="App Development">App Development</option>
                           <option value="3D Modeling / Printing">3D Modeling / Printing</option>
                           <option value="Electronic Circuits">Electronic Circuits</option>
                           <option value="AI / Machine Learning">AI / Machine Learning</option>
                           <option value="Other Engineering Service">Other Engineering Service</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase tracking-widest text-black dark:text-white ml-4">Project Description</label>
                        <textarea required rows={6} placeholder="Tell us about your project requirements..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium text-black dark:text-white resize-none placeholder:text-slate-400 dark:placeholder:text-slate-600" />
                     </div>
                     <button disabled={loading} className="w-full py-6 bg-brand-900 hover:bg-black dark:hover:bg-brand-800 text-white rounded-2xl text-lg tracking-tight font-bold transition-all transform active:scale-[0.98] shadow-xl shadow-brand-900/20">
                        {loading ? 'Submitting...' : 'Send Request'}
                     </button>
                  </form>
               </motion.div>
            </div>
          ) : (
            <>
               <div className="lg:col-span-5">
                  <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-200 dark:border-slate-800 shadow-xl sticky top-32">
                     <h2 className="text-xl font-bold mb-6 italic text-black dark:text-white">Enter Tracking ID</h2>
                     <div className="flex gap-4">
                        <input type="text" placeholder="e.g. YEO-XJ39F" value={trackingId} onChange={e => setTrackingId(e.target.value.toUpperCase())} className="flex-grow px-6 py-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono text-black dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600" />
                        <button onClick={() => handleSearch()} className="p-4 bg-brand-900 text-white rounded-2xl hover:bg-black transition-colors"><Search className="w-6 h-6" /></button>
                     </div>

                     {searchResult && (
                       <div className="mt-12 space-y-8">
                          <div className="p-8 bg-brand-50 dark:bg-brand-950/30 rounded-[2rem] border border-brand-100 dark:border-brand-900/50">
                             <div className="text-[10px] font-bold uppercase tracking-widest text-brand-500 dark:text-brand-400 mb-2">Project Status</div>
                             <div className="flex items-center gap-3">
                                {searchResult.status === 'completed' ? <CheckCircle className="w-6 h-6 text-green-500" /> : <Clock className="w-6 h-6 text-orange-500 animate-pulse" />}
                                <span className="text-2xl font-bold capitalize text-black dark:text-white">{searchResult.status}</span>
                             </div>
                          </div>

                          <div className="space-y-4">
                             <div className="flex justify-between items-center text-sm">
                                <span className="text-black dark:text-slate-400 font-black uppercase tracking-wider text-[11px]">Project ID</span>
                                <span className="font-mono font-bold text-black dark:text-white">{searchResult.trackingId}</span>
                             </div>
                             <div className="flex justify-between items-center text-sm">
                                <span className="text-black dark:text-slate-400 font-black uppercase tracking-wider text-[11px]">Category</span>
                                <span className="font-bold text-black dark:text-white">{searchResult.serviceType}</span>
                             </div>
                             <div className="flex justify-between items-center text-sm">
                                <span className="text-black dark:text-slate-400 font-black uppercase tracking-wider text-[11px]">Submitted</span>
                                <span className="font-bold text-black dark:text-white">{searchResult.createdAt?.toDate ? new Date(searchResult.createdAt.toDate()).toLocaleDateString() : 'Just now'}</span>
                             </div>
                          </div>

                          {searchResult.deliveryUrl && (
                             <a href={searchResult.deliveryUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 w-full py-5 bg-green-500 text-white rounded-2xl font-bold shadow-lg shadow-green-100 dark:shadow-green-900/20 hover:scale-[1.02] transition-transform">
                                <Download className="w-5 h-5" /> Download Deliverables
                             </a>
                          )}
                       </div>
                     )}
                  </div>
               </div>

               <div className="lg:col-span-7">
                  {searchResult ? (
                    <div className="bg-slate-900 dark:bg-black rounded-[3rem] p-4 h-[700px] flex flex-col shadow-2xl relative overflow-hidden ring-1 ring-white/10">
                       <div className="p-6 border-b border-white/10 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center"><MessageSquare className="text-white w-5 h-5" /></div>
                             <div>
                                <h3 className="text-white font-bold tracking-tight text-sm">Project Chat</h3>
                                <div className="text-[10px] text-brand-400 font-black uppercase tracking-widest mt-0.5">Live with YEO Tech Team</div>
                             </div>
                          </div>
                       </div>

                       <div className="flex-grow overflow-y-auto p-6 space-y-4 scrollbar-hide">
                          {messages.map(msg => (
                            <div key={msg.id} className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}>
                               <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                                 msg.sender === 'customer' ? 'bg-brand-600 text-white rounded-tr-none shadow-lg' : 'bg-white/10 text-slate-200 rounded-tl-none border border-white/5'
                               }`}>
                                  <div className="text-[10px] font-bold opacity-60 mb-1">{msg.sender === 'customer' ? 'You' : (msg.senderName || 'YEO Tech')}</div>
                                  {msg.text}
                               </div>
                            </div>
                          ))}
                          {messages.length === 0 && (
                            <div className="h-full flex items-center justify-center text-slate-500 font-bold text-xs italic">No messages yet. Start the conversation...</div>
                          )}
                       </div>

                       <form onSubmit={sendMessage} className="p-4 bg-white/5 rounded-[2rem] m-2 border border-white/10 flex gap-2 shadow-inner">
                          <input type="text" placeholder="Type your message..." value={chatMessage} onChange={e => setChatMessage(e.target.value)} className="flex-grow bg-transparent text-white px-4 py-2 focus:outline-none text-sm font-medium" />
                          <button type="submit" className="p-3 bg-brand-500 text-white rounded-xl hover:bg-brand-400 transition-colors"><Send className="w-5 h-5" /></button>
                       </form>
                    </div>
                  ) : (
                    <div className="h-full min-h-[500px] bg-white dark:bg-slate-900 border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem] flex items-center justify-center text-slate-400 dark:text-slate-600 font-black uppercase tracking-widest text-center p-12">
                       Enter your tracking ID to access your project dashboard and chat with the team.
                    </div>
                  )}
               </div>
            </>
          )}
       </div>
    </div>
  );
}
