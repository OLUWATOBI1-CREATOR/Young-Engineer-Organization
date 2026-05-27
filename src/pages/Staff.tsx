import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { Settings, BarChart, Clock, ExternalLink, Briefcase, CheckCircle, Mail, FileText, Upload, Trash2, Send, MessageCircle, BookOpen, ClipboardCheck, Plus, User, Info, Paperclip, Headphones, Video } from 'lucide-react';
import { collection, query, orderBy, getDocs, updateDoc, doc, addDoc, serverTimestamp, deleteDoc, where, onSnapshot, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from '../lib/firebase';

export default function Staff() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const sidebarLinks = [
    { name: 'Overview', path: '/staff', icon: BarChart },
    { name: 'Training', path: '/staff/training', icon: BookOpen },
    { name: 'Virtual Rooms', path: '/staff/virtual', icon: Video },
    { name: 'Projects', path: '/staff/projects', icon: Briefcase },
    { name: 'Communications', path: '/staff/chat', icon: MessageCircle },
    { name: 'Client Inquiries', path: '/staff/inquiries', icon: Mail },
    { name: 'Consultations', path: '/staff/consultations', icon: Headphones },
    { name: 'Contracts / Files', path: '/staff/files', icon: FileText },
    { name: 'Student Results', path: '/staff/results', icon: ClipboardCheck },
    { name: 'Notifications', path: '/staff/notifications', icon: Send },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex transition-colors duration-300 text-black dark:text-white">
      {/* Console Toggle Button (Floating on Mobile) */}
      <button 
        id="staff-console-toggle"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed bottom-8 right-8 w-14 h-14 bg-blue-600 text-white rounded-full shadow-2xl z-[60] flex items-center justify-center hover:scale-110 active:scale-95 transition-all"
      >
        {isMobileMenuOpen ? <Plus className="w-6 h-6 rotate-45 transform transition-transform" /> : <Settings className="w-6 h-6" />}
      </button>

      {/* Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          id="staff-console-backdrop"
          className="fixed inset-0 bg-black/60 dark:bg-black/80 z-40 lg:hidden backdrop-blur-md"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside id="staff-console-sidebar" className={`fixed lg:static top-0 left-0 bottom-0 w-72 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col transition-all duration-300 z-50 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
          <div className="p-8 border-b border-slate-100 dark:border-slate-700">
             <div className="flex items-center gap-3 text-brand-600 mb-2">
                <Settings className="w-6 h-6" />
                <span className="font-bold uppercase tracking-widest text-xs">Staff Portal</span>
             </div>
             <h2 className="text-xl font-bold font-display italic dark:text-white">YEO Staff</h2>
          </div>
          
          <nav className="flex-grow p-6 space-y-2 overflow-y-auto">
             {sidebarLinks.map(link => (
               <Link 
                key={link.path} 
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${
                  location.pathname === link.path 
                    ? 'bg-brand-900 text-white shadow-lg shadow-brand-100' 
                    : 'text-slate-950 dark:text-slate-100 font-black hover:bg-slate-50 dark:hover:bg-white/5 hover:text-brand-600'
                }`}
               >
                 <link.icon className="w-5 h-5" />
                 {link.name}
               </Link>
             ))}
          </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 lg:p-12 overflow-y-auto pt-8 lg:pt-12">
         <Routes>
            <Route index element={<StaffOverview />} />
            <Route path="training" element={<StaffTraining />} />
            <Route path="virtual" element={<StaffVirtualRoom />} />
            <Route path="projects" element={<StaffProjects />} />
            <Route path="chat" element={<StaffCommunications />} />
            <Route path="inquiries" element={<StaffInquiries />} />
            <Route path="consultations" element={<StaffConsultations />} />
            <Route path="files" element={<StaffFiles />} />
            <Route path="results" element={<StaffStudentResults />} />
            <Route path="notifications" element={<StaffNotifications />} />
            <Route path="*" element={<div className="flex flex-col items-center justify-center h-full py-20 text-slate-950 dark:text-slate-100 font-black uppercase tracking-widest italic">Section Under Maintenance</div>} />
         </Routes>
      </main>
    </div>
  );
}

function StaffNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [courses, setCourses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ title: '', message: '', targetRole: 'all', targetCourse: 'all' });

  useEffect(() => {
    fetchNotifications();
    fetchCourses();
  }, []);

  async function fetchCourses() {
    try {
      const snap = await getDocs(collection(db, 'applications'));
      const courseSet = new Set<string>();
      snap.docs.forEach(doc => {
        const data = doc.data();
        if (data.courseId) courseSet.add(data.courseId);
      });
      setCourses(Array.from(courseSet).sort());
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchNotifications() {
    try {
      const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'notifications'), {
        ...formData,
        userId: 'all',
        createdAt: serverTimestamp()
      });
      setFormData({ title: '', message: '', targetRole: 'all', targetCourse: 'all' });
      fetchNotifications();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'notifications');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDoc(doc(db, 'notifications', id));
      fetchNotifications();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `notifications/${id}`);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
       <h1 className="text-4xl font-bold text-black dark:text-white">Notifications Board</h1>
       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 text-black dark:text-white">Create New Notification</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Title</label>
                   <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Target Audience</label>
                   <select value={formData.targetRole} onChange={e => setFormData({...formData, targetRole: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold appearance-none text-black dark:text-white">
                      <option value="all">All Users</option>
                      <option value="student">Students</option>
                      <option value="staff">Staff</option>
                   </select>
                </div>
                {formData.targetRole === 'student' && (
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Target Course</label>
                      <select value={formData.targetCourse} onChange={e => setFormData({...formData, targetCourse: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold appearance-none text-black dark:text-white">
                         <option value="all">All Courses</option>
                         {courses.map(c => (
                           <option key={c} value={c}>{c}</option>
                         ))}
                      </select>
                   </div>
                )}
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Message</label>
                <textarea required rows={4} value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium resize-none text-black dark:text-white" />
             </div>
             <button disabled={loading} className="px-8 py-4 bg-brand-600 text-white rounded-xl font-bold uppercase tracking-widest flex justify-center items-center gap-2 hover:bg-brand-700 disabled:opacity-50 transition-colors">
               {loading ? 'Posting...' : <><Send className="w-4 h-4" /> Post Notification</>}
             </button>
          </form>
       </div>

       <div className="space-y-4">
          <h2 className="text-xl font-bold pt-4 text-black dark:text-white">Recent Notifications</h2>
          {notifications.map(n => (
            <div key={n.id} className="p-6 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl flex justify-between items-start shadow-sm">
               <div>
                  <div className="flex gap-3 items-center mb-2">
                    <div className="flex gap-1">
                      <span className="px-3 py-1 bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 rounded-full text-[10px] font-bold uppercase tracking-widest">{n.targetRole}</span>
                      {n.targetCourse && n.targetCourse !== 'all' && (
                        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-900 text-slate-950 dark:text-slate-100 font-black rounded-full text-[10px] font-bold uppercase tracking-widest">{n.targetCourse}</span>
                      )}
                    </div>
                    <h3 className="font-bold text-lg text-black dark:text-white">{n.title}</h3>
                  </div>
                  <p className="text-slate-950 dark:text-slate-100 text-sm mt-1 font-black">{n.message}</p>
               </div>
               <button onClick={() => handleDelete(n.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                  <Trash2 className="w-5 h-5" />
               </button>
            </div>
          ))}
          {notifications.length === 0 && <p className="text-slate-950 dark:text-slate-100 font-black italic">No notifications posted yet.</p>}
       </div>
    </div>
  );
}

function StaffConsultations() {
  const [consults, setConsults] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'consultations'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setConsults(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.warn("Could not subscribe to consultations:", err);
    });
    return () => unsub();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'consultations', id), { status });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'consultations');
    }
  };

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-center px-4">
          <h1 className="text-4xl font-bold italic tracking-tight">Student-Staff 1on1</h1>
          <div className="text-xs font-black text-slate-900 bg-slate-100 dark:bg-white/5 dark:text-slate-100 px-4 py-2 rounded-full uppercase tracking-widest">{consults.length} Queued</div>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {consults.map(c => (
            <div key={c.id} className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[3rem] shadow-sm relative group overflow-hidden hover:border-brand-200 transition-all">
               <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                     <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                       c.status === 'approved' ? 'bg-green-50 text-green-600' :
                       c.status === 'rejected' ? 'bg-red-50 text-red-600' :
                       'bg-orange-50 text-orange-600'
                     }`}>{c.status}</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-black dark:text-white uppercase tracking-tight">{c.topic}</h3>
                  <p className="text-slate-800 dark:text-slate-200 text-sm font-bold mb-8 italic leading-relaxed">"{c.message}"</p>
                  <div className="pt-8 border-t border-slate-50 dark:border-slate-700/50 flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-950 dark:text-slate-100 font-black text-lg">{c.userName?.charAt(0)}</div>
                        <div>
                           <div className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Requested By</div>
                           <div className="font-bold text-black dark:text-white">{c.userName}</div>
                        </div>
                     </div>
                     <div className="flex gap-2">
                        <button onClick={() => handleUpdateStatus(c.id, 'approved')} className="p-3 bg-brand-900 text-white rounded-2xl hover:bg-brand-800 transition-colors shadow-lg shadow-brand-900/20" title="Approve Request"><CheckCircle className="w-5 h-5" /></button>
                     </div>
                  </div>
               </div>
            </div>
          ))}
          {consults.length === 0 && <p className="text-slate-950 dark:text-slate-100 font-black italic py-10 col-span-full text-center">No student consultation requests found.</p>}
       </div>
    </div>
  );
}

function StaffOverview() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [boardroomSession, setBoardroomSession] = useState<any>(null);

  useEffect(() => {
    const docRef = doc(db, 'live_classes', 'staff_general_meeting');
    const unsub = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        setBoardroomSession(snap.data());
      } else {
        setBoardroomSession(null);
      }
    }, (err) => {
      console.error("Could not retrieve boardroom link:", err);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'contracts'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setInquiries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => {
      console.error(err);
    });
    return () => unsub();
  }, []);

  return (
    <div className="space-y-12">
       <div className="flex justify-between items-end">
          <div>
             <h1 className="text-4xl font-bold mb-4">Hello, Staff Member</h1>
             <p className="text-slate-900 dark:text-slate-100 font-black italic">Manage client projects and inquiries here.</p>
          </div>
       </div>

       {boardroomSession && boardroomSession.meetingLink && (
          <div className={`border rounded-[2rem] p-8 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden w-full ${boardroomSession.isLive ? 'bg-brand-900 border-brand-800 text-white shadow-2xl animate-fade-in group' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700/50 dark:text-slate-100'}`}>
             <div className="absolute top-0 right-0 p-8 opacity-10">
                <Video className="w-48 h-48" />
             </div>
             
             <div className="relative z-10 flex items-center gap-6 text-left max-w-2xl">
                <div className={`hidden sm:flex shrink-0 w-16 h-16 border rounded-2xl items-center justify-center ${boardroomSession.isLive ? 'bg-white/10 border-white/20' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
                   <Video className={`w-8 h-8 ${boardroomSession.isLive ? 'text-brand-300 animate-pulse' : 'text-slate-400'}`} />
                </div>
                <div>
                   <div className="flex items-center gap-3 mb-2">
                       {boardroomSession.isLive ? (
                          <>
                             <span className="flex h-3 w-3 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                             </span>
                             <span className="text-xs uppercase font-black tracking-widest text-red-400">Live Boardroom Meeting</span>
                          </>
                       ) : (
                          <>
                             <span className="flex h-3 w-3 relative">
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-slate-400 dark:bg-slate-500"></span>
                             </span>
                             <span className="text-xs uppercase font-black tracking-widest text-slate-500">Boardroom Link Available</span>
                          </>
                       )}
                   </div>
                   <h3 className="text-2xl font-bold mb-1">{boardroomSession.topic || 'Staff Alignment Meeting'}</h3>
                   <p className={`text-sm font-medium ${boardroomSession.isLive ? 'text-brand-200' : 'text-slate-500 dark:text-slate-400'}`}>{boardroomSession.agenda || 'Join the interactive sync now.'}</p>
                </div>
             </div>
             
             <a 
                href={boardroomSession.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`relative z-10 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-colors shadow-lg flex items-center gap-2 whitespace-nowrap ${boardroomSession.isLive ? 'bg-white text-brand-900 hover:bg-slate-100' : 'bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-800'}`}
             >
                <Video className="w-4 h-4" />
                {boardroomSession.isLive ? 'Join Boardroom Live' : 'Enter Boardroom'}
             </a>
          </div>
       )}

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           { [
            { label: 'Total Inquiries', value: inquiries.length, icon: Mail },
            { label: 'Pending Projects', value: inquiries.filter(i => i.status === 'pending').length, icon: Briefcase },
            { label: 'Completed Deals', value: inquiries.filter(i => i.status === 'approved').length, icon: CheckCircle },
          ].map(stat => (
            <div key={stat.label} className="p-10 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[3rem] shadow-sm">
               <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900 text-brand-600 dark:text-brand-400 rounded-2xl flex items-center justify-center mb-6"><stat.icon className="w-6 h-6" /></div>
               <div className="text-3xl font-bold mb-2 tracking-tight dark:text-white">{stat.value}</div>
               <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-slate-100">{stat.label}</span>
               </div>
            </div>
          ))}
       </div>

       <div className="bg-slate-900 rounded-[3rem] p-10 text-white mt-12 max-w-3xl">
          <h3 className="text-2xl font-bold mb-8 italic uppercase tracking-tight">Recent Inquiries</h3>
          <div className="space-y-4">
             {inquiries.slice(0,3).map(inq => (
               <div key={inq.id} className="flex items-center justify-between p-6 bg-white/5 border border-white/10 rounded-2xl">
                  <div>
                     <div className="font-bold text-sm">{inq.name}</div>
                     <div className="text-slate-300 text-xs mt-1 font-medium">{inq.subject}</div>
                  </div>
                  <Link to="/staff/inquiries" className="text-brand-400 hover:text-brand-300 transition-colors"><ExternalLink className="w-5 h-5" /></Link>
               </div>
             ))}
             {inquiries.length === 0 && <p className="text-slate-400 font-bold italic">No inquiries yet.</p>}
          </div>
       </div>
    </div>
  );
}

function StaffFiles() {
  const [files, setFiles] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'staff_files'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setFiles(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error(err);
    });
    return () => unsub();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const storageRef = ref(storage, `staff_files/${Date.now()}_${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(uploadResult.ref);

      await addDoc(collection(db, 'staff_files'), {
        title: title || file.name,
        fileName: file.name,
        url,
        storagePath: uploadResult.ref.fullPath,
        createdAt: serverTimestamp()
      });

      setFile(null);
      setTitle('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'staff_files');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string, storagePath: string) {
    try {
      await deleteObject(ref(storage, storagePath));
      await deleteDoc(doc(db, 'staff_files', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `staff_files/${id}`);
    }
  }

  return (
    <div className="space-y-8 max-w-5xl">
       <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold">Contracts & Files</h1>
       </div>

       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 text-black dark:text-white">Upload New Document</h2>
          <form onSubmit={handleUpload} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-white">Document Title</label>
                   <input required type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Service Contract #1" className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-white">Select File</label>
                   <div className="relative">
                      <input required type="file" onChange={e => setFile(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                      <div className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl flex items-center gap-3 text-slate-950 dark:text-slate-100 font-bold overflow-hidden">
                         <Upload className="w-5 h-5 shrink-0" />
                         <span className="truncate font-medium">{file ? file.name : 'Choose a file...'}</span>
                      </div>
                   </div>
                </div>
             </div>
             <button disabled={uploading || !file} className="btn-primary py-4 px-8 justify-center disabled:opacity-50">
               {uploading ? 'Uploading...' : <><Upload className="w-4 h-4 mr-2" /> Upload to Cloud</>}
             </button>
          </form>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {files.map(f => (
            <div key={f.id} className="p-6 bg-white border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-md transition-all group">
               <div className="w-12 h-12 bg-slate-50 text-brand-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors">
                  <FileText className="w-6 h-6" />
               </div>
               <h3 className="font-bold text-slate-800 mb-1 truncate">{f.title}</h3>
               <p className="text-xs text-slate-950 dark:text-slate-100 font-black mb-6 truncate">{f.fileName}</p>
               <div className="flex justify-between items-center">
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-brand-600 uppercase tracking-widest hover:underline">View File</a>
                  <button onClick={() => handleDelete(f.id, f.storagePath)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                     <Trash2 className="w-5 h-5" />
                  </button>
               </div>
            </div>
          ))}
          {files.length === 0 && <p className="text-slate-950 dark:text-slate-100 font-black italic py-8 text-center col-span-full">No files uploaded yet.</p>}
       </div>
    </div>
  );
}

function StaffProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [chatMessage, setChatMessage] = useState('');
  const [deliveryUrl, setDeliveryUrl] = useState('');

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'project_requests'), where('assignedStaffId', '==', user.uid));
    const unsub = onSnapshot(q, (snap) => {
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!selectedProjectId) return;
    const q = query(collection(db, 'project_requests', selectedProjectId, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [selectedProjectId]);

  const handleUpdateStatus = async (id: string, status: string) => {
    await updateDoc(doc(db, 'project_requests', id), { status });
  };

  const handleUpdateDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !deliveryUrl) return;
    await updateDoc(doc(db, 'project_requests', selectedProjectId), { 
      deliveryUrl,
      status: 'completed'
    });
    setDeliveryUrl('');
    alert('Project delivered successfully!');
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !selectedProjectId) return;
    await addDoc(collection(db, 'project_requests', selectedProjectId, 'messages'), {
      text: chatMessage,
      sender: 'staff',
      senderName: user?.displayName || 'Staff',
      createdAt: serverTimestamp()
    });
    setChatMessage('');
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  return (
    <div className="space-y-8">
       <h1 className="text-4xl font-bold">My Projects</h1>
       
       <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Project List */}
          <div className="lg:col-span-4 space-y-4">
             {projects.map(p => (
                <div key={p.id} onClick={() => setSelectedProjectId(p.id)} className={`p-6 rounded-[2rem] border transition-all cursor-pointer ${
                  selectedProjectId === p.id ? 'bg-brand-900 text-white shadow-xl' : 'bg-white dark:bg-slate-800 text-black dark:text-white border-slate-100 dark:border-slate-700/50 hover:border-brand-200'
                }`}>
                   <div className="font-bold mb-1">{p.name}</div>
                   <div className={`text-[10px] font-bold uppercase tracking-tight ${selectedProjectId === p.id ? 'text-brand-300' : 'text-slate-950 dark:text-slate-100 font-black'}`}>{p.serviceType}</div>
                   <div className="mt-4 flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'
                      }`}>{p.status}</span>
                      <div className="text-[10px] opacity-60">{p.trackingId}</div>
                   </div>
                </div>
             ))}
             {projects.length === 0 && <p className="text-slate-950 dark:text-slate-100 font-black italic">No assigned projects yet.</p>}
          </div>

          {/* Project Workspace */}
          <div className="lg:col-span-8">
             {selectedProjectId && selectedProject ? (
               <div className="space-y-8">
                  {/* Delivery Section */}
                  <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 border border-slate-100 dark:border-slate-700/50 shadow-sm">
                     <h3 className="font-bold text-lg mb-4 text-black dark:text-white">Project Delivery</h3>
                     <form onSubmit={handleUpdateDelivery} className="flex gap-4">
                        <input type="url" placeholder="https://drive.google.com/..." value={deliveryUrl} onChange={e => setDeliveryUrl(e.target.value)} className="flex-grow px-6 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700/50 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 text-black dark:text-white" />
                        <button className="btn-primary rounded-xl px-6">Deliver Project</button>
                     </form>
                     <div className="mt-6 flex gap-3">
                        <button onClick={() => handleUpdateStatus(selectedProjectId, 'in-progress')} className="text-xs font-bold text-blue-600 hover:underline">Mark In Progress</button>
                        <button onClick={() => handleUpdateStatus(selectedProjectId, 'pending')} className="text-xs font-bold text-slate-950 dark:text-slate-100 font-black hover:underline">Mark Pending</button>
                     </div>
                  </div>

                  {/* Chat Section */}
                  <div className="bg-slate-900 rounded-[3rem] p-6 h-[600px] flex flex-col shadow-2xl relative overflow-hidden">
                     <div className="p-4 border-b border-white/10 flex items-center gap-4">
                        <div className="w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center"><MessageCircle className="text-white w-5 h-5" /></div>
                        <div>
                           <h3 className="text-white font-bold text-sm">Client Chat: {selectedProject.name}</h3>
                           <div className="text-[10px] text-brand-400 font-bold uppercase tracking-widest">Direct communication channel</div>
                        </div>
                     </div>
                     
                     <div className="flex-grow overflow-y-auto p-6 space-y-4">
                        {messages.map(msg => (
                          <div key={msg.id} className={`flex ${msg.sender === 'staff' ? 'justify-end' : 'justify-start'}`}>
                             <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                               msg.sender === 'staff' ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-white/10 text-slate-200 rounded-tl-none'
                             }`}>
                                <div className="text-[10px] font-bold opacity-60 mb-1">{msg.sender === 'staff' ? 'You' : (msg.senderName || 'Client')}</div>
                                {msg.text}
                             </div>
                          </div>
                        ))}
                     </div>

                     <form onSubmit={sendMessage} className="p-4 bg-white/5 rounded-2xl border border-white/10 flex gap-2">
                        <input type="text" placeholder="Type message to client..." value={chatMessage} onChange={e => setChatMessage(e.target.value)} className="flex-grow bg-transparent text-white px-4 py-2 focus:outline-none text-sm" />
                        <button type="submit" className="p-3 bg-brand-500 text-white rounded-xl hover:bg-brand-400 transition-colors"><Send className="w-5 h-5" /></button>
                     </form>
                  </div>
               </div>
             ) : (
               <div className="h-full min-h-[400px] border-4 border-dashed border-slate-100 rounded-[3rem] flex items-center justify-center text-slate-300 font-bold uppercase tracking-widest text-center p-12">
                  Select a project to start working
               </div>
             )}
          </div>
       </div>
    </div>
  );
}

function StaffInquiries() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [expandedInquiries, setExpandedInquiries] = useState<Record<string, boolean>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'contracts'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setInquiries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => {
      console.error(err);
    });
    return () => unsub();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'contracts', id), { status });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'contracts');
    }
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleClearAll = () => {
    setShowClearConfirm(true);
  };

  return (
    <div className="space-y-8">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Client Inquiries</h1>
          {inquiries.length > 0 && (
             <button 
               onClick={handleClearAll}
               className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-red-600/20 text-sm flex items-center gap-2 cursor-pointer select-none"
             >
                <Trash2 className="w-4 h-4" /> Clear All Inquiries
             </button>
          )}
       </div>
       <div className="bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700/50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
             <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700/50">
                   <tr className="text-xs font-black uppercase tracking-widest text-black dark:text-white">
                      <th className="px-10 py-6">Client</th>
                      <th className="px-10 py-6">Subject / Message</th>
                      <th className="px-10 py-6">Status</th>
                      <th className="px-10 py-6 text-right">Actions</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                   {inquiries.map(inq => {
                      const isExpanded = !!expandedInquiries[inq.id];
                      const needsReadMore = (inq.message && inq.message.length > 80) || (inq.subject && inq.subject.length > 50);

                      return (
                        <tr key={inq.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors">
                           <td className="px-10 py-8">
                              <div className="font-bold text-black dark:text-white">{inq.name}</div>
                             <div className="text-black dark:text-slate-300 text-xs mt-1 font-bold">{inq.email}</div>
                           </td>
                           <td className="px-10 py-8 max-w-sm">
                              <div className={`text-sm font-semibold text-black dark:text-white font-black mb-2 ${!isExpanded && inq.subject && inq.subject.length > 50 ? 'line-clamp-1 truncate' : 'break-words'}`}>
                                 {inq.subject}
                              </div>
                              <div className={`text-xs text-black dark:text-slate-300 font-bold whitespace-pre-wrap break-words leading-relaxed ${!isExpanded ? 'line-clamp-2' : ''}`}>
                                 {inq.message}
                              </div>
                              {needsReadMore && (
                                 <button 
                                   onClick={() => setExpandedInquiries(prev => ({ ...prev, [inq.id]: !isExpanded }))}
                                   className="text-xs text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300 font-black mt-3 flex items-center gap-1 cursor-pointer select-none underline"
                                 >
                                    {isExpanded ? 'Read Less' : 'Read More'}
                                 </button>
                              )}
                           </td>
                           <td className="px-10 py-8">
                              <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-tight ${
                                inq.status === 'approved' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400' :
                                inq.status === 'rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400' :
                                'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                              }`}>
                                {inq.status || 'Pending'}
                              </span>
                           </td>
                           <td className="px-10 py-8 text-right">
                              <div className="flex justify-end gap-3">
                                 <button onClick={() => handleUpdateStatus(inq.id, 'approved')} className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all" title="Mark Approved"><CheckCircle className="w-5 h-5" /></button>
                                 <button onClick={() => handleUpdateStatus(inq.id, 'rejected')} className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all" title="Mark Rejected"><Clock className="w-5 h-5" /></button>
                                 <button onClick={() => handleDelete(inq.id)} className="p-2 text-red-600 dark:text-red-400 hover:text-red-500 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all cursor-pointer hover:scale-105 active:scale-95" title="Delete"><Trash2 className="w-5 h-5" /></button>
                              </div>
                           </td>
                        </tr>
                      );
                   })}
                   {inquiries.length === 0 && (
                     <tr>
                        <td colSpan={4} className="px-10 py-8 text-center text-black dark:text-white font-bold italic">No client inquiries found.</td>
                     </tr>
                   )}
                </tbody>
             </table>
          </div>
       </div>

      {deleteId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl max-w-sm w-full shadow-2xl border border-slate-100 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Delete Inquiry?</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-semibold">
              Are you sure you want to delete this inquiry? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setDeleteId(null)} 
                className="px-5 py-2.5 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white transition-all cursor-pointer text-sm font-bold"
              >
                Cancel
              </button>
              <button 
                onClick={async () => {
                  try {
                    await deleteDoc(doc(db, 'contracts', deleteId));
                  } catch (err) {
                    handleFirestoreError(err, OperationType.DELETE, `contracts/${deleteId}`);
                  } finally {
                    setDeleteId(null);
                  }
                }} 
                className="px-5 py-2.5 rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white transition-all shadow-lg shadow-red-600/20 cursor-pointer text-sm font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {showClearConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl max-w-sm w-full shadow-2xl border border-slate-100 dark:border-slate-800">
            <h3 className="text-xl font-bold text-red-600 dark:text-red-400 mb-4 font-black">Clear All Inquiries?</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-semibold">
              Are you sure you want to delete ALL client inquiries? This action is permanent and cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowClearConfirm(false)} 
                className="px-5 py-2.5 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white transition-all cursor-pointer text-sm font-bold"
              >
                Cancel
              </button>
              <button 
                onClick={async () => {
                  try {
                    const q = query(collection(db, 'contracts'));
                    const snap = await getDocs(q);
                    const deletePromises = snap.docs.map(item => deleteDoc(item.ref));
                    await Promise.all(deletePromises);
                  } catch (err) {
                    handleFirestoreError(err, OperationType.DELETE, 'contracts');
                  } finally {
                    setShowClearConfirm(false);
                  }
                }} 
                className="px-5 py-2.5 rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white transition-all shadow-lg shadow-red-600/20 cursor-pointer text-sm font-bold"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StaffTraining() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [material, setMaterial] = useState<{title: string, file: File | null}>({title: '', file: null});
  const [uploading, setUploading] = useState(false);

  // New Live Class States
  const [liveSession, setLiveSession] = useState<any>(null);
  const [liveTopic, setLiveTopic] = useState('');
  const [liveLink, setLiveLink] = useState('');
  const [liveNotesInput, setLiveNotesInput] = useState('');
  const [liveMessages, setLiveMessages] = useState<any[]>([]);
  const [liveChatMsg, setLiveChatMsg] = useState('');

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'courses'), where('instructorId', '==', user.uid));
    const unsub = onSnapshot(q, (snap) => {
      setCourses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!selectedCourseId) return;
    const q = query(collection(db, 'applications'), where('courseId', '==', selectedCourseId), where('status', '==', 'approved'));
    const unsub = onSnapshot(q, (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [selectedCourseId]);

  // Live Class State Listener
  useEffect(() => {
    if (!selectedCourseId) {
      setLiveSession(null);
      return;
    }
    const docRef = doc(db, 'live_classes', selectedCourseId);
    const unsub = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setLiveSession(data);
        setLiveTopic(data?.topic || '');
        setLiveLink(data?.meetingLink || '');
        setLiveNotesInput(data?.liveNotes || '');
      } else {
        setLiveSession({ isLive: false, topic: '', meetingLink: '', liveNotes: '' });
        setLiveTopic('');
        setLiveLink('');
        setLiveNotesInput('');
      }
    }, (err) => {
      console.error("Subscription error for live_classes:", err);
    });
    return () => unsub();
  }, [selectedCourseId]);

  // Live Class Messages Listener
  useEffect(() => {
    if (!selectedCourseId) {
      setLiveMessages([]);
      return;
    }
    const q = query(collection(db, 'live_classes', selectedCourseId, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      setLiveMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [selectedCourseId]);

  const handleToggleLiveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    const currentlyLive = liveSession?.isLive || false;
    await setDoc(doc(db, 'live_classes', selectedCourseId), {
      isLive: !currentlyLive,
      topic: liveTopic || 'Live Subject Walkthrough',
      meetingLink: liveLink || 'https://meet.google.com/new',
      liveNotes: liveNotesInput,
      updatedAt: serverTimestamp()
    }, { merge: true });
  };

  const handleUpdateLiveNotes = async (val: string) => {
    setLiveNotesInput(val);
    if (!selectedCourseId) return;
    await setDoc(doc(db, 'live_classes', selectedCourseId), {
      liveNotes: val,
      updatedAt: serverTimestamp()
    }, { merge: true });
  };

  const handleSendLiveMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveChatMsg.trim() || !selectedCourseId || !user) return;
    await addDoc(collection(db, 'live_classes', selectedCourseId, 'messages'), {
      text: liveChatMsg,
      senderId: user.uid,
      senderName: user.displayName || 'Instructor',
      createdAt: serverTimestamp()
    });
    setLiveChatMsg('');
  };

  const handleDeleteLiveMessage = async (msgId: string) => {
    if (!selectedCourseId) return;
    await deleteDoc(doc(db, 'live_classes', selectedCourseId, 'messages', msgId));
  };

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!material.file || !selectedCourseId) return;
    setUploading(true);
    try {
      const storageRef = ref(storage, `course_materials/${selectedCourseId}/${Date.now()}_${material.file.name}`);
      const uploadResult = await uploadBytes(storageRef, material.file);
      const url = await getDownloadURL(uploadResult.ref);

      await addDoc(collection(db, 'course_materials'), {
        courseId: selectedCourseId,
        title: material.title || material.file.name,
        url,
        fileName: material.file.name,
        createdAt: serverTimestamp()
      });
      setMaterial({title: '', file: null});
      alert('Material uploaded successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleGradeStudent = async (studentId: string, courseTitle: string) => {
     const grade = prompt("Enter Grade (A, B, C, etc.):");
     const feedback = prompt("Enter Feedback:");
     if (!grade) return;
     
     await addDoc(collection(db, 'results'), {
       studentId,
       courseId: courseTitle,
       grade,
       feedback,
       createdAt: serverTimestamp()
     });
     alert('Grade submitted!');
  };

  const selectedCourse = courses.find(c => c.id === selectedCourseId);

  return (
    <div className="space-y-8">
       <h1 className="text-4xl font-bold">Training Management</h1>
       <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-4">
             <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-slate-200 px-4">Assigned Courses</h3>
             {courses.map(c => (
                <div key={c.id} onClick={() => setSelectedCourseId(c.id)} className={`p-6 rounded-[2rem] border transition-all cursor-pointer ${
                  selectedCourseId === c.id ? 'bg-brand-900 text-white shadow-xl px-8 scale-105' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700/50 hover:border-brand-200'
                }`}>
                   <div className="font-bold text-lg mb-1">{c.title}</div>
                   <div className="flex items-center gap-2 text-[10px] opacity-100 font-black uppercase tracking-widest text-brand-600 dark:text-brand-400">
                      <Clock className="w-3 h-3" /> Training Active
                   </div>
                </div>
             ))}
             {courses.length === 0 && <p className="text-slate-900 dark:text-slate-100 px-4 italic font-bold">No courses assigned to you.</p>}
          </div>

          <div className="lg:col-span-8">
             {selectedCourseId && selectedCourse ? (
               <div className="space-y-8">
                  {/* Live Classroom Controls Card */}
                  <div className="bg-gradient-to-br from-brand-900 via-slate-900 to-black text-white rounded-[3rem] p-8 border border-white/10 shadow-xl overflow-hidden relative">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -z-10" />
                     <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                           <span className="relative flex h-3 w-3">
                              {liveSession?.isLive && (
                                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                              )}
                              <span className={`relative inline-flex rounded-full h-3 w-3 ${liveSession?.isLive ? 'bg-green-500' : 'bg-slate-500'}`}></span>
                           </span>
                           <h3 className="text-xl font-bold uppercase tracking-tight">
                              {liveSession?.isLive ? '🔴 Live Session Active' : 'Offline Training Class'}
                           </h3>
                        </div>
                        <div className="text-[10px] font-black tracking-widest uppercase bg-white/10 px-3 py-1 rounded-full text-slate-200">
                           Instructor Admin console
                        </div>
                     </div>

                     <form onSubmit={handleToggleLiveSession} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase text-slate-300">Class Topic / Focus</label>
                              <input 
                                type="text" 
                                value={liveTopic} 
                                onChange={e => setLiveTopic(e.target.value)} 
                                placeholder="e.g. Modern Express Server-Side Setup" 
                                className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400 text-sm text-white"
                              />
                           </div>
                           <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase text-slate-300">Class Link (Meet / Jitsi)</label>
                              <input 
                                type="text" 
                                value={liveLink} 
                                onChange={e => setLiveLink(e.target.value)} 
                                placeholder="https://meet.google.com/abc-defg-hij" 
                                className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400 text-sm text-white"
                              />
                           </div>
                        </div>
                        <button type="submit" className={`w-full py-4 rounded-xl font-bold tracking-widest uppercase text-xs transition-all ${
                           liveSession?.isLive ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-brand-500 hover:bg-brand-600 text-white'
                        }`}>
                           {liveSession?.isLive ? '⛔ End Live Training Class' : '🚀 Launch Live Class Session'}
                        </button>
                     </form>

                     {liveSession?.isLive && (
                        <div className="mt-8 border-t border-white/10 pt-6 space-y-6 animate-fade-in">
                           <div className="space-y-2">
                              <h4 className="text-xs font-black uppercase tracking-widest text-brand-300 flex items-center gap-2">
                                 <span>✍️ Instructor\'s Live Whiteboard / Notes</span>
                                 <span className="text-[9px] bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded font-mono font-bold animate-pulse">Syncing on-change</span>
                               </h4>
                              <textarea 
                                rows={4}
                                value={liveNotesInput} 
                                onChange={e => handleUpdateLiveNotes(e.target.value)} 
                                placeholder="Type anything here (e.g. key code snippets, commands, formulas, today's schedule) to instantly mirror to student screens..." 
                                className="w-full p-4 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-400 text-xs font-mono text-emerald-400 leading-relaxed"
                              />
                           </div>

                           {/* Live Chat Panel */}
                           <div className="space-y-3">
                              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Classroom Live Chat</h4>
                              <div className="bg-black/40 border border-white/10 rounded-xl p-4 h-48 overflow-y-auto flex flex-col space-y-3">
                                 {liveMessages.map(msg => (
                                    <div key={msg.id} className="text-xs text-slate-100 flex items-start gap-2 group">
                                       <div className="font-bold text-brand-300 shrink-0">{msg.senderName}:</div>
                                       <div className="break-all flex-grow">{msg.text}</div>
                                       <button onClick={() => handleDeleteLiveMessage(msg.id)} title="Delete message" className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity p-0.5 shrink-0 select-none">
                                          <Trash2 className="w-3.5 h-3.5" />
                                       </button>
                                    </div>
                                 ))}
                                 {liveMessages.length === 0 && (
                                    <div className="h-full flex items-center justify-center text-[11px] text-slate-500 italic">No live chat activity yet. Tell students to write questions here!</div>
                                 )}
                               </div>
                               <form onSubmit={handleSendLiveMessage} className="flex gap-2">
                                  <input 
                                    type="text" 
                                    value={liveChatMsg} 
                                    onChange={e => setLiveChatMsg(e.target.value)} 
                                    placeholder="Send broadcast message to all students..." 
                                    className="flex-grow px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none text-xs text-white placeholder-slate-500 border-none outline-none"
                                  />
                                  <button type="submit" className="px-5 py-3 bg-brand-500 hover:bg-brand-600 rounded-xl text-white transition-colors flex items-center justify-center"><Send className="w-4 h-4" /></button>
                               </form>
                           </div>
                        </div>
                     )}
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-8 border border-slate-100 dark:border-slate-700/50 shadow-sm">
                     <h3 className="font-bold text-xl mb-6 flex items-center gap-3">
                        <Upload className="text-brand-500 w-6 h-6" /> Upload Training Materials
                     </h3>
                     <form onSubmit={handleUploadMaterial} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <input required type="text" placeholder="Material Title" value={material.title} onChange={e => setMaterial({...material, title: e.target.value})} className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500" />
                           <div className="relative">
                              <input required type="file" onChange={e => setMaterial({...material, file: e.target.files?.[0] || null})} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
                              <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700/50 rounded-2xl flex items-center gap-3 text-slate-950 dark:text-slate-100 font-black overflow-hidden">
                                 <Paperclip className="w-5 h-5 shrink-0" />
                                 <span className="truncate">{material.file ? material.file.name : 'Choose File...'}</span>
                              </div>
                           </div>
                        </div>
                        <button disabled={uploading} className="btn-primary w-full py-4 rounded-2xl disabled:opacity-50">
                           {uploading ? 'Uploading...' : 'Publish to Students'}
                        </button>
                     </form>
                  </div>

                  <div className="bg-slate-900 dark:bg-black rounded-[3rem] p-8 text-white">
                     <h3 className="text-xl font-bold mb-8 italic uppercase tracking-tight flex items-center gap-3">
                        <User className="w-6 h-6 text-brand-400" /> Registered Students
                     </h3>
                     <div className="space-y-4">
                        {students.map(s => (
                           <div key={s.id} className="flex items-center justify-between p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                              <div className="flex items-center gap-4">
                                 <div className="w-12 h-12 bg-brand-500/20 rounded-xl flex items-center justify-center font-bold text-brand-400 uppercase">
                                    {s.fullName?.[0] || 'S'}
                                 </div>
                                 <div>
                                    <div className="font-bold">{s.fullName}</div>
                                    <div className="text-slate-950 dark:text-slate-100 font-black text-xs">{s.phone}</div>
                                 </div>
                              </div>
                              <button onClick={() => handleGradeStudent(s.userId || s.id, selectedCourse.title)} className="p-3 bg-brand-600 hover:bg-brand-500 rounded-xl transition-colors shadow-lg">
                                 <ClipboardCheck className="w-5 h-5 text-white" />
                              </button>
                           </div>
                        ))}
                        {students.length === 0 && <p className="text-slate-950 dark:text-slate-100 font-black text-sm italic">No students registered yet.</p>}
                     </div>
                  </div>
               </div>
             ) : (
               <div className="h-full min-h-[400px] border-4 border-dashed border-slate-100 rounded-[3rem] flex items-center justify-center text-slate-300 font-bold uppercase tracking-widest text-center p-12">
                  Select a course to manage training
               </div>
             )}
          </div>
       </div>
    </div>
  );
}

function StaffCommunications() {
  const { user } = useAuth();
  const [admins, setAdmins] = useState<any[]>([]);
  const [selectedAdminId, setSelectedAdminId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [chatMessage, setChatMessage] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'admin'));
    const unsub = onSnapshot(q, (snap) => {
      setAdmins(snap.docs.map(d => ({ id: d.id, uid: d.id, ...d.data() })));
    }, (err) => {
      console.error(err);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!selectedAdminId || !user) return;
    const chatId = [user.uid, selectedAdminId].sort().join('_');
    const q = query(collection(db, 'staff_admin_chats', chatId, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [selectedAdminId, user]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !selectedAdminId || !user) return;
    const chatId = [user.uid, selectedAdminId].sort().join('_');
    await addDoc(collection(db, 'staff_admin_chats', chatId, 'messages'), {
      text: chatMessage,
      senderId: user.uid,
      senderName: user.displayName || 'Staff',
      createdAt: serverTimestamp()
    });
    setChatMessage('');
  };

  const selectedAdmin = admins.find(a => a.uid === selectedAdminId);

  return (
    <div className="space-y-8">
       <h1 className="text-4xl font-bold">Communications</h1>
       <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-4">
             <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-slate-200 px-4">Management Contact</h3>
             {admins.map(a => (
                <div key={a.uid} onClick={() => setSelectedAdminId(a.uid)} className={`p-6 rounded-[2rem] border transition-all cursor-pointer flex items-center gap-4 ${
                  selectedAdminId === a.uid ? 'bg-brand-900 text-white shadow-xl' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700/50 hover:border-brand-200'
                }`}>
                   <div className="w-12 h-12 bg-brand-500 rounded-xl flex items-center justify-center text-white font-bold">
                      {a.displayName?.[0] || 'A'}
                   </div>
                   <div>
                      <div className="font-bold">{a.displayName || 'Admin'}</div>
                      <div className={`text-[10px] font-bold uppercase ${selectedAdminId === a.uid ? 'text-brand-300' : 'text-brand-600'}`}>Official Support</div>
                   </div>
                </div>
             ))}
          </div>

          <div className="lg:col-span-8">
             {selectedAdminId && selectedAdmin ? (
                <div className="bg-white dark:bg-slate-800 rounded-[3rem] p-6 h-[700px] flex flex-col shadow-2xl relative overflow-hidden border border-slate-100 dark:border-slate-700/50">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-4">
                       <div className="w-12 h-12 bg-brand-900 rounded-2xl flex items-center justify-center text-white"><MessageCircle className="w-6 h-6" /></div>
                       <div>
                          <h3 className="font-bold text-slate-800 dark:text-white">Admin: {selectedAdmin.displayName || 'Operations'}</h3>
                          <div className="text-[10px] text-brand-600 font-bold uppercase tracking-widest">Internal Logistics Channel</div>
                       </div>
                    </div>
                    
                    <div className="flex-grow overflow-y-auto p-6 space-y-6">
                       {messages.map(msg => (
                         <div key={msg.id} className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] p-5 rounded-[1.5rem] text-sm shadow-sm ${
                              msg.senderId === user?.uid ? 'bg-brand-900 text-white rounded-tr-none' : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-tl-none'
                            }`}>
                               {msg.text}
                            </div>
                         </div>
                       ))}
                    </div>

                    <form onSubmit={sendMessage} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 flex gap-3">
                       <input type="text" placeholder="Type internal message..." value={chatMessage} onChange={e => setChatMessage(e.target.value)} className="flex-grow bg-transparent text-slate-800 dark:text-white px-6 py-4 focus:outline-none font-medium" />
                       <button type="submit" className="p-4 bg-brand-900 text-white rounded-xl hover:bg-brand-800 transition-colors shadow-lg"><Send className="w-5 h-5" /></button>
                    </form>
                </div>
             ) : (
                <div className="h-full min-h-[400px] border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem] flex items-center justify-center text-slate-950 dark:text-slate-100 font-black uppercase tracking-widest text-center p-12">
                   Select an admin to start internal communication
                </div>
             )}
          </div>
       </div>
    </div>
  );
}

const OFFICIAL_SCALE = [
  { grade: 'A+', range: '90% – 100%', level: 'Outstanding', meaning: 'Exceptional performance and leadership' },
  { grade: 'A', range: '80% – 89%', level: 'Excellent', meaning: 'Highly professional and competent' },
  { grade: 'B+', range: '75% – 79%', level: 'Very Good', meaning: 'Strong performance with consistency' },
  { grade: 'B', range: '70% – 74%', level: 'Good', meaning: 'Satisfactory and reliable performance' },
  { grade: 'C+', range: '65% – 69%', level: 'Above Average', meaning: 'Acceptable but requires improvement' },
  { grade: 'C', range: '60% – 64%', level: 'Average', meaning: 'Minimum acceptable organizational standard' },
  { grade: 'D', range: '50% – 59%', level: 'Weak', meaning: 'Unsatisfactory performance' },
  { grade: 'F', range: 'Below 50%', level: 'Fail', meaning: 'Serious lack of compliance or competence' }
];

function StaffStudentResults() {
  const [results, setResults] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ studentId: '' });
  const [selectedCourses, setSelectedCourses] = useState<{courseId: string, grade: string, performanceLevel: string, officialMeaning: string}[]>([{courseId: '', grade: '', performanceLevel: '', officialMeaning: ''}]);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const q = query(collection(db, 'results'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setResults(snap.docs.map(d => ({ id: d.id, ...d.data() })));

      const userQ = query(collection(db, 'users'), where('role', '==', 'student'));
      const userSnap = await getDocs(userQ);
      setStudents(userSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      const courseSnap = await getDocs(collection(db, 'courses'));
      setCourses(courseSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  const addCourseLine = () => setSelectedCourses([...selectedCourses, {courseId: '', grade: '', performanceLevel: '', officialMeaning: ''}]);
  const removeCourseLine = (idx: number) => setSelectedCourses(selectedCourses.filter((_, i) => i !== idx));
  const updateCourseLine = (idx: number, field: 'courseId' | 'grade' | 'performanceLevel' | 'officialMeaning', value: string) => {
    const updated = [...selectedCourses];
    const item = updated[idx];
    if (item) {
       (item as any)[field] = value;
    }
    setSelectedCourses(updated);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedCourses.some(c => !c.courseId || !c.grade || !c.performanceLevel || !c.officialMeaning)) {
       alert("Please fill in course name, performance level, and official meaning for all entries.");
       return;
    }
    setLoading(true);
    try {
      const student = students.find(s => s.uid === formData.studentId || s.id === formData.studentId);
      
      const promises = selectedCourses.map(c => 
         addDoc(collection(db, 'results'), {
            studentId: formData.studentId,
            courseId: c.courseId,
            grade: c.grade,
            performanceLevel: c.performanceLevel,
            officialMeaning: c.officialMeaning,
            feedback: c.officialMeaning, // preserved for backward compatibility
            studentName: student?.displayName || student?.email || 'Unknown Student',
            createdAt: serverTimestamp()
        })
      );
      
      await Promise.all(promises);

      setFormData({ studentId: '' });
      setSelectedCourses([{courseId: '', grade: '', performanceLevel: '', officialMeaning: ''}]);
      fetchData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'results');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDoc(doc(db, 'results', id));
      fetchData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `results/${id}`);
    }
  }

  return (
    <div className="space-y-8 max-w-5xl">
       <h1 className="text-4xl font-black italic uppercase tracking-tighter text-black dark:text-white">Student Results Board</h1>
       
       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 p-8 shadow-sm text-black dark:text-white">
          <div className="flex items-center justify-between mb-6">
             <h2 className="text-xl font-bold text-black dark:text-white">Upload Result</h2>
             <button type="button" onClick={addCourseLine} className="px-4 py-2 bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors flex items-center gap-2">
               <Plus className="w-3 h-3" /> Add Course
             </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="space-y-2 max-w-md">
                <label className="text-[10px] font-black uppercase tracking-widest text-black dark:text-white text-opacity-100">Student</label>
                <select required value={formData.studentId} onChange={e => setFormData({...formData, studentId: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold appearance-none text-black dark:text-white">
                   <option value="" className="text-black dark:text-white dark:bg-slate-900">Select Student</option>
                   {students.map(s => (
                     <option key={s.id} value={s.id} className="text-black dark:text-white dark:bg-slate-900">{s.displayName || s.email}</option>
                   ))}
                </select>
             </div>

             <div className="space-y-6">
                 <h3 className="text-xs font-black uppercase tracking-widest text-black dark:text-white">Course Grades</h3>
                 {selectedCourses.map((item, idx) => (
                    <div key={idx} className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 space-y-4 relative animate-fade-in text-left">
                       
                       {/* Header with Title and Trash Button */}
                       <div className="flex justify-between items-center pb-2 border-b border-slate-200/50 dark:border-slate-800/60">
                          <span className="text-xs font-black text-brand-600 uppercase tracking-widest">Result Line #${idx + 1}</span>
                          {selectedCourses.length > 1 && (
                             <button type="button" onClick={() => removeCourseLine(idx)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition-colors">
                                <Trash2 className="w-4 h-4" />
                             </button>
                          )}
                       </div>

                       {/* Grid for Course, Performance Level, Official Meaning, Derived Grade */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                           {/* Course Selector */}
                           <div className="md:col-span-4 space-y-1.5">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Course Name</label>
                              <select required value={item.courseId} onChange={e => updateCourseLine(idx, 'courseId', e.target.value)} className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white">
                                 <option value="">Select Course</option>
                                 {courses.map(c => (
                                   <option key={c.id} value={c.title || c.id}>{c.title}</option>
                                 ))}
                              </select>
                           </div>

                           {/* Performance Level */}
                           <div className="md:col-span-3 space-y-1.5">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Performance Level</label>
                              <select required value={item.performanceLevel || ''} onChange={e => {
                                 const val = e.target.value;
                                 const match = OFFICIAL_SCALE.find(s => s.level === val);
                                 if (match) {
                                    updateCourseLine(idx, 'performanceLevel', match.level);
                                    updateCourseLine(idx, 'officialMeaning', match.meaning);
                                    updateCourseLine(idx, 'grade', match.grade);
                                 } else {
                                    updateCourseLine(idx, 'performanceLevel', '');
                                    updateCourseLine(idx, 'officialMeaning', '');
                                    updateCourseLine(idx, 'grade', '');
                                 }
                              }} className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white">
                                 <option value="">Select Level</option>
                                 {OFFICIAL_SCALE.map(s => (
                                   <option key={s.level} value={s.level}>{s.level}</option>
                                 ))}
                              </select>
                           </div>

                           {/* Official Meaning */}
                           <div className="md:col-span-3 space-y-1.5">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Official Meaning</label>
                              <select required value={item.officialMeaning || ''} onChange={e => {
                                 const val = e.target.value;
                                 const match = OFFICIAL_SCALE.find(s => s.meaning === val);
                                 if (match) {
                                    updateCourseLine(idx, 'performanceLevel', match.level);
                                    updateCourseLine(idx, 'officialMeaning', match.meaning);
                                    updateCourseLine(idx, 'grade', match.grade);
                                 } else {
                                    updateCourseLine(idx, 'performanceLevel', '');
                                    updateCourseLine(idx, 'officialMeaning', '');
                                    updateCourseLine(idx, 'grade', '');
                                 }
                              }} className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white">
                                 <option value="">Select Meaning</option>
                                 {OFFICIAL_SCALE.map(s => (
                                   <option key={s.meaning} value={s.meaning}>{s.meaning}</option>
                                 ))}
                              </select>
                           </div>

                           {/* Derived Grade Display */}
                           <div className="md:col-span-2 space-y-1.5">
                              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Grade</label>
                              <div className="px-4 py-3 bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl font-black text-brand-600 dark:text-brand-400 text-center text-sm min-h-[46px] flex items-center justify-center">
                                 {item.grade || '—'}
                              </div>
                           </div>
                        </div>

                     </div>
                  ))}
               </div>
              <button disabled={loading} className="btn-primary py-4 px-8 justify-center disabled:opacity-50">
               {loading ? 'Uploading...' : <><ClipboardCheck className="w-4 h-4 mr-2" /> Publish Result</>}
             </button>
          </form>
       </div>

       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm">
          <table className="w-full text-left">
             <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
                 <tr className="text-xs font-black uppercase tracking-widest text-black dark:text-white">
                    <th className="px-8 py-6">Student</th>
                    <th className="px-8 py-6">Course</th>
                    <th className="px-8 py-6">Grade</th>
                    <th className="px-8 py-6">Performance Level</th>
                    <th className="px-8 py-6">Official Meaning</th>
                    <th className="px-8 py-6 text-right">Actions</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
                 {results.map(r => {
                   const match = OFFICIAL_SCALE.find(s => s.grade === r.grade);
                   const perfLevel = r.performanceLevel || match?.level || '—';
                   const officialMean = r.officialMeaning || match?.meaning || r.feedback || '—';
                   return (
                     <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50">
                        <td className="px-8 py-6 font-bold text-black dark:text-white">{r.studentName}</td>
                        <td className="px-8 py-6 text-black dark:text-white text-sm font-bold">{r.courseId}</td>
                        <td className="px-8 py-6">
                           <span className="px-3 py-1 bg-brand-500/10 text-brand-950 dark:text-brand-300 font-black rounded-lg text-sm border border-brand-500/20">
                              {r.grade}
                           </span>
                        </td>
                        <td className="px-8 py-6 text-xs text-black dark:text-white font-black uppercase tracking-wider">{perfLevel}</td>
                        <td className="px-8 py-6 text-sm text-slate-600 dark:text-slate-300 font-semibold">{officialMean}</td>
                        <td className="px-8 py-6 text-right">
                           <button onClick={() => handleDelete(r.id)} className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/25 rounded-lg transition-colors">
                              <Trash2 className="w-5 h-5" />
                           </button>
                        </td>
                     </tr>
                   );
                 })}
                 {results.length === 0 && (
                   <tr><td colSpan={6} className="p-8 text-center text-black dark:text-white font-black uppercase tracking-widest text-xs">No results found.</td></tr>
                 )}
              </tbody></table>
       </div>

       {/* Grading System Table */}
       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm p-8 space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-700 pb-4">
             <h2 className="text-xl font-bold uppercase tracking-tight text-black dark:text-white">Official Grading Scale</h2>
             <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-1">Institutional academic performance benchmarks and compliance matrix</p>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full text-left">
                <thead>
                   <tr className="text-xs font-black uppercase tracking-widest text-black dark:text-white border-b border-slate-100 dark:border-slate-700">
                      <th className="px-6 py-4">Grade</th>
                      <th className="px-6 py-4">Percentage Range</th>
                      <th className="px-6 py-4">Performance Level</th>
                      <th className="px-6 py-4">Official Meaning</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-sm font-bold">
                   {[
                      { grade: 'A+', range: '90% – 100%', level: 'Outstanding', meaning: 'Exceptional performance and leadership', color: 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20' },
                      { grade: 'A', range: '80% – 89%', level: 'Excellent', meaning: 'Highly professional and competent', color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20' },
                      { grade: 'B+', range: '75% – 79%', level: 'Very Good', meaning: 'Strong performance with consistency', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20' },
                      { grade: 'B', range: '70% – 74%', level: 'Good', meaning: 'Satisfactory and reliable performance', color: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20' },
                      { grade: 'C+', range: '65% – 69%', level: 'Above Average', meaning: 'Acceptable but requires improvement', color: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20' },
                      { grade: 'C', range: '60% – 64%', level: 'Average', meaning: 'Minimum acceptable organizational standard', color: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20' },
                      { grade: 'D', range: '50% – 59%', level: 'Weak', meaning: 'Unsatisfactory performance', color: 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20' },
                      { grade: 'F', range: 'Below 50%', level: 'Fail', meaning: 'Serious lack of compliance or competence', color: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20' },
                   ].map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50">
                         <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 font-black rounded text-xs border ${item.color}`}>
                               {item.grade}
                            </span>
                         </td>
                         <td className="px-6 py-4 text-black dark:text-white tracking-tight">{item.range}</td>
                         <td className="px-6 py-4 text-black dark:text-white uppercase tracking-wider text-xs">{item.level}</td>
                         <td className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium">{item.meaning}</td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );
}

function StaffVirtualRoom() {
  const { user } = useAuth();
  const [studentSession, setStudentSession] = useState<any>(null);
  const [studentTopic, setStudentTopic] = useState('');
  const [studentLink, setStudentLink] = useState('');
  const [studentDescr, setStudentDescr] = useState('');

  // 1. Listen for General Student Virtual Class
  useEffect(() => {
    const docRef = doc(db, 'live_classes', 'student_general_class');
    const unsub = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setStudentSession(data);
        setStudentTopic(data.topic || '');
        setStudentLink(data.meetingLink || '');
        setStudentDescr(data.description || '');
      } else {
        setStudentSession({ isLive: false, topic: '', meetingLink: '', description: '' });
      }
    }, (err) => {
      console.error("student_general_class snapshot error:", err);
    });
    return () => unsub();
  }, []);

  const handleToggleStudentClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentlyLive = studentSession?.isLive || false;
    await setDoc(doc(db, 'live_classes', 'student_general_class'), {
      isLive: !currentlyLive,
      topic: studentTopic || 'General Virtual Class Session',
      meetingLink: studentLink || 'https://meet.google.com/new',
      description: studentDescr || 'Welcome to the Young Engineers Organization Virtual Classroom!',
      updatedAt: serverTimestamp()
    }, { merge: true });
  };

  return (
    <div className="space-y-12 animate-fade-in text-black dark:text-white">
       <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
             <Video className="w-8 h-8 text-brand-600 animate-pulse" />
             Virtual Classroom Console
          </h1>
          <p className="text-slate-900 dark:text-slate-200 font-extrabold italic mt-2">
             Activate or configure live links for the general student virtual classroom.
          </p>
       </div>

       <div className="grid grid-cols-1 gap-12">
          {/* Student Virtual Class Section */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[3rem] p-10 shadow-sm space-y-6 relative overflow-hidden">
             <div className="flex justify-between items-start">
                <div>
                   <h2 className="text-xl font-bold text-black dark:text-white">🌍 Student General Virtual Classroom</h2>
                   <p className="text-xs text-slate-400 mt-1">Configure and launch the main live class accessed by all students from their main dashboard.</p>
                </div>
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                   studentSession?.isLive ? 'bg-green-100 dark:bg-green-950/40 text-green-600' : 'bg-slate-100 dark:bg-slate-900 text-slate-500'
                }`}>
                   {studentSession?.isLive ? '● Live Now' : 'Offline'}
                </span>
             </div>

             <form onSubmit={handleToggleStudentClass} className="space-y-4">
                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase text-slate-400">Classroom Link (Meet, Teams, Zoom)</label>
                   <input 
                      type="text" 
                      value={studentLink} 
                      onChange={e => setStudentLink(e.target.value)} 
                      placeholder="https://meet.google.com/xxx-xxxx-xxx" 
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-semibold text-black dark:text-white border-slate-150"
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-400">Dynamic Topic / Focus</label>
                   <input 
                      type="text" 
                      value={studentTopic} 
                      onChange={e => setStudentTopic(e.target.value)} 
                      placeholder="e.g. Weekly Full-Stack Review and Live Q&A" 
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-semibold text-black dark:text-white border-slate-150"
                   />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase text-slate-400">Class Highlights / Welcome Message</label>
                   <textarea 
                      rows={3} 
                      value={studentDescr} 
                      onChange={e => setStudentDescr(e.target.value)} 
                      placeholder="Enter description, objectives or preparation instructions..." 
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-semibold text-black dark:text-white border-slate-150"
                   />
                </div>

                <div className="flex gap-4 pt-4">
                   <button 
                      type="submit" 
                      className={`flex-1 py-4 rounded-2xl font-bold tracking-widest uppercase text-xs text-white transition-all ${
                         studentSession?.isLive ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-900 hover:bg-brand-850'
                      }`}
                   >
                      {studentSession?.isLive ? '⛔ Close Virtual class' : '🚀 Launch General Class'}
                   </button>
                   {studentSession?.isLive && (
                      <a 
                         href={studentSession.meetingLink} 
                         target="_blank" 
                         rel="noopener noreferrer" 
                         className="px-6 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl flex items-center justify-center hover:text-brand-600 text-black dark:text-white dark:hover:text-brand-400 transition-colors"
                         title="Enter Classroom"
                      >
                         <ExternalLink className="w-5 h-5" />
                      </a>
                   )}
                </div>
             </form>
          </div>
       </div>
    </div>
  );
}
