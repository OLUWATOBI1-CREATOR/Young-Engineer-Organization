import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { 
  BarChart as BarChartIcon, 
  Users, 
  BookOpen, 
  MessageSquare, 
  Settings, 
  Award, 
  Plus,
  CheckCircle,
  Clock,
  ExternalLink,
  Bell,
  ClipboardCheck,
  Send,
  Briefcase,
  Layers,
  Trash2,
  Rocket,
  Globe,
  Tag,
  Ban,
  UserCheck,
  Mail,
  Headphones,
  X,
  Video,
  MessageCircle
} from 'lucide-react';
import { collection, query, getDocs, updateDoc, doc, where, orderBy, addDoc, serverTimestamp, deleteDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, auth } from '../lib/firebase';
import { sendCertificateEmail } from '../lib/emailService';
import { v4 as uuidv4 } from 'uuid';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';

export default function Admin() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const sidebarLinks = [
    { name: 'Overview', path: '/admin', icon: BarChartIcon },
    { name: 'Training Apps', path: '/admin/apps', icon: Clock },
    { name: 'Course Manager', path: '/admin/courses', icon: BookOpen },
    { name: 'Project Requests', path: '/admin/projects', icon: Briefcase },
    { name: 'Client Inquiries', path: '/admin/inquiries', icon: Mail },
    { name: 'Consultations', path: '/admin/consultations', icon: Headphones },
    { name: 'Results', path: '/admin/results', icon: ClipboardCheck },
    { name: 'Blog Posts', path: '/admin/blog', icon: MessageSquare },
    { name: 'Community Hub', path: '/admin/community', icon: Globe },
    { name: 'Certificates', path: '/admin/certificates', icon: Award },
    { name: 'Announcements', path: '/admin/announcements', icon: Tag },
    { name: 'Recent Updates', path: '/admin/updates', icon: Bell },
    { name: 'Notifications', path: '/admin/notifications', icon: Send },
    { name: 'Portfolio', path: '/admin/portfolio', icon: Rocket },
    { name: 'User Management', path: '/admin/users', icon: Users },
    { name: 'Virtual Boardroom', path: '/admin/virtual', icon: Video },
    { name: 'Communications', path: '/admin/chat', icon: MessageCircle },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex transition-colors duration-300 text-black dark:text-white">
      {/* Console Toggle Button (Floating on Mobile) */}
      <button 
        id="admin-console-toggle"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed bottom-8 right-8 w-14 h-14 bg-brand-600 text-white rounded-full shadow-2xl z-[60] flex items-center justify-center hover:scale-110 active:scale-95 transition-all"
      >
        {isMobileMenuOpen ? <Plus className="w-6 h-6 rotate-45 transform transition-transform" /> : <Settings className="w-6 h-6" />}
      </button>

      {/* Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          id="admin-console-backdrop"
          className="fixed inset-0 bg-black/60 dark:bg-black/80 z-40 lg:hidden backdrop-blur-md"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside id="admin-console-sidebar" className={`fixed lg:static top-0 left-0 bottom-0 w-72 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col transition-all duration-300 z-50 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
          <div className="p-8 border-b border-slate-100 dark:border-slate-700">
             <div className="flex items-center gap-3 text-brand-600 mb-2">
                <Settings className="w-6 h-6" />
                <span className="font-bold uppercase tracking-widest text-xs">Admin Console</span>
             </div>
             <h2 className="text-xl font-bold font-display italic dark:text-white">YEO Panel v1.0</h2>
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
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-brand-600'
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
            <Route index element={<AdminOverview />} />
            <Route path="apps" element={<AdminApplications />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="inquiries" element={<AdminInquiries />} />
            <Route path="consultations" element={<AdminConsultations />} />
            <Route path="courses" element={<AdminCourseManager />} />
            <Route path="results" element={<AdminResults />} />
            <Route path="portfolio" element={<AdminPortfolioManager />} />
            <Route path="blog" element={<AdminBlogManager />} />
            <Route path="community" element={<AdminCommunityManager />} />
            <Route path="certificates" element={<AdminCertificateManager />} />
            <Route path="announcements" element={<AdminAnnouncements />} />
            <Route path="updates" element={<AdminRecentUpdates />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="virtual" element={<AdminVirtualMeeting />} />
            <Route path="chat" element={<AdminCommunications />} />
            <Route path="*" element={<div className="flex flex-col items-center justify-center h-full py-20 text-slate-950 dark:text-slate-100 font-black uppercase tracking-widest italic">Section Under Maintenance</div>} />
         </Routes>
      </main>
    </div>
  );
}

function AdminInquiries() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [expandedInquiries, setExpandedInquiries] = useState<Record<string, boolean>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    fetchInquiries();
  }, []);

  async function fetchInquiries() {
    try {
      const q = query(collection(db, 'contracts'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setInquiries(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'contracts', id), { status });
      fetchInquiries();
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
          <h1 className="text-4xl font-bold italic tracking-tight text-slate-900 dark:text-white">Client Inquiries</h1>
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
                         <div className={`text-sm font-black text-black dark:text-white mb-2 ${!isExpanded && inq.subject && inq.subject.length > 50 ? 'line-clamp-1 truncate' : 'break-words'}`}>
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
                         <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                           inq.status === 'approved' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400' :
                           inq.status === 'rejected' ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400' :
                           'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                         }`}>
                           {inq.status || 'Pending'}
                         </span>
                      </td>
                      <td className="px-10 py-8 text-right">
                         <div className="flex justify-end gap-3">
                            <button onClick={() => handleUpdateStatus(inq.id, 'approved')} className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all cursor-pointer hover:scale-105 active:scale-95" title="Approve"><CheckCircle className="w-5 h-5" /></button>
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
                    fetchInquiries();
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
                    fetchInquiries();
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

function AdminConsultations() {
  const [consults, setConsults] = useState<any[]>([]);

  useEffect(() => {
    fetchConsults();
  }, []);

  async function fetchConsults() {
    try {
      const q = query(collection(db, 'consultations'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setConsults(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'consultations', id), { status });
      fetchConsults();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'consultations');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this request?")) return;
    try {
       await deleteDoc(doc(db, 'consultations', id));
       fetchConsults();
    } catch (err) {
       handleFirestoreError(err, OperationType.DELETE, `consultations/${id}`);
    }
  };

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold italic tracking-tight">Consultations</h1>
          <div className="text-xs font-black text-slate-950 bg-slate-100 dark:bg-white/10 dark:text-slate-100 px-4 py-2 rounded-full uppercase tracking-widest">{consults.length} Active</div>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {consults.map(c => (
            <div key={c.id} className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2.5rem] shadow-sm relative group overflow-hidden">
               <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                     <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                       c.status === 'approved' ? 'bg-green-50 text-green-600' :
                       c.status === 'rejected' ? 'bg-red-50 text-red-600' :
                       'bg-orange-50 text-orange-600'
                     }`}>{c.status}</span>
                     <button onClick={() => handleDelete(c.id)} className="p-2 text-slate-300 hover:text-red-500 rounded-xl transition-all"><Trash2 className="w-5 h-5" /></button>
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-black dark:text-white">{c.topic}</h3>
                  <p className="text-slate-800 dark:text-slate-300 text-sm font-bold mb-6 italic leading-relaxed">"{c.message}"</p>
                  <div className="pt-6 border-t border-slate-50 dark:border-slate-700/50 flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-brand-50 list-none dark:bg-brand-900/30 rounded-xl flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-sm">{c.userName?.charAt(0)}</div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100">By {c.userName}</div>
                     </div>
                     <div className="flex gap-2">
                        <button onClick={() => handleUpdateStatus(c.id, 'approved')} className="p-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100" title="Complete"><CheckCircle className="w-4 h-4" /></button>
                        <button onClick={() => handleUpdateStatus(c.id, 'pending')} className="p-2 bg-slate-100 text-slate-800 rounded-xl hover:bg-slate-200" title="Mark Pending"><Clock className="w-4 h-4" /></button>
                     </div>
                  </div>
               </div>
            </div>
          ))}
          {consults.length === 0 && <p className="text-slate-900 dark:text-slate-100 italic py-10 col-span-full text-center font-bold">No consultation requests found.</p>}
       </div>
    </div>
  );
}

function AdminOverview() {
  const [isMounted, setIsMounted] = useState(false);
  const [boardroomSession, setBoardroomSession] = useState<any>(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalStaff: 0,
    totalAdmins: 0,
    totalApps: 0,
    totalPosts: 0,
    recentApps: [] as any[]
  });
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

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
    async function fetchData() {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        let stuCount = 0;
        let staffCount = 0;
        let adminCount = 0;
        usersSnap.forEach(snap => {
          const d = snap.data();
          if (d.role === 'admin') adminCount++;
          else if (d.role === 'staff') staffCount++;
          else stuCount++;
        });

        const appRef = collection(db, 'applications');
        const appQ = query(appRef, orderBy('createdAt', 'desc'));
        const appSnap = await getDocs(appQ);
        const apps = appSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const commSnap = await getDocs(collection(db, 'community_posts'));

        setStats({
          totalStudents: stuCount,
          totalStaff: staffCount,
          totalAdmins: adminCount,
          totalApps: apps.length,
          totalPosts: commSnap.size,
          recentApps: apps.slice(0, 3)
        });

        setChartData([
          { name: 'Users', count: stuCount + staffCount + adminCount },
          { name: 'Admins', count: adminCount },
          { name: 'Staff', count: staffCount },
          { name: 'Students', count: stuCount },
          { name: 'Apps', count: apps.length },
          { name: 'Hub', count: commSnap.size },
        ]);

      } catch (err) {
        console.error(err);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="space-y-12">
       <div className="flex justify-between items-end">
          <div>
             <h1 className="text-4xl font-bold mb-4">Hello, Admin</h1>
             <p className="text-slate-950 dark:text-slate-100 font-black italic">Here is what is happening at Young Engineers Organization today.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <Link to="/admin/virtual" className="btn-secondary py-3 px-6 text-sm flex items-center gap-2 rounded-2xl shadow-sm border-brand-200">
               <Video className="w-5 h-5 text-brand-600" /> Virtual Room
            </Link>
            <div className="flex gap-4">
               <Link to="/admin/community" className="btn-secondary py-3 px-6 text-sm flex items-center gap-2 rounded-2xl shadow-sm">
                  <Globe className="w-5 h-5" /> Hub Posts
               </Link>
               <Link to="/admin/announcements" className="btn-primary py-3 px-6 text-sm flex items-center gap-2 rounded-2xl shadow-lg">
                  <Plus className="w-5 h-5" /> Quick Post
               </Link>
            </div>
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

       <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
          {[
            { label: 'Total Students', value: stats.totalStudents, grow: 'Users', icon: Users },
            { label: 'Total Staff', value: stats.totalStaff, grow: 'Team', icon: UserCheck },
            { label: 'Total Admins', value: stats.totalAdmins, grow: 'Admin', icon: Settings },
            { label: 'Applications', value: stats.totalApps, grow: 'New', icon: Clock },
            { label: 'Hub Posts', value: stats.totalPosts || 0, grow: 'Live', icon: Globe },
          ].map((stat, i) => (
           <div key={i} className="p-10 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[3rem] shadow-sm hover:shadow-md transition-shadow">
               <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900 text-slate-950 dark:text-slate-100 rounded-2xl flex items-center justify-center mb-6"><stat.icon className="w-6 h-6" /></div>
               <div className="text-3xl font-bold mb-2 tracking-tight text-black dark:text-white">{stat.value}</div>
               <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-widest text-slate-950 dark:text-slate-100">{stat.label}</span>
                  <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/30 px-2 py-0.5 rounded-full">{stat.grow}</span>
               </div>
            </div>
          ))}
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="bg-slate-900 dark:bg-black rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600/10 blur-[100px]" />
             <h3 className="text-2xl font-bold mb-8 italic uppercase tracking-tight relative z-10">Latest Applications</h3>
             <div className="space-y-4 relative z-10">
                {stats.recentApps.map(app => (
                  <div key={app.id} className="flex items-center justify-between p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                     <div>
                        <div className="font-bold text-sm">{app.fullName || app.userId}</div>
                        <div className="text-slate-900 dark:text-slate-100 text-xs mt-1 font-bold">Applied for {app.courseId}</div>
                     </div>
                     <Link to="/admin/apps" className="text-brand-400 hover:text-brand-300 transition-colors"><ExternalLink className="w-5 h-5" /></Link>
                  </div>
                ))}
                {stats.recentApps.length === 0 && <p className="text-slate-950 dark:text-slate-100 font-black text-sm">No applications found.</p>}
             </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700/50 p-10 shadow-sm transition-colors">
             <h3 className="text-2xl font-bold mb-8 italic text-black dark:text-white">Platform Health</h3>
             <div className="h-64 min-h-[256px] w-full min-w-0">
                {isMounted && (
                   <ResponsiveContainer width="100%" height={256} minWidth={1} minHeight={1}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748B', fontWeight: 700 }} />
                    <YAxis hide />
                    <Tooltip cursor={{ fill: '#F1F5F9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" radius={[10, 10, 10, 10]} barSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#2563eb' : '#94a3b8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                )}
             </div>
          </div>
       </div>
    </div>
  );
}

function AdminApplications() {
  const [apps, setApps] = useState<any[]>([]);
  const [deleteAppId, setDeleteAppId] = useState<string | null>(null);

  useEffect(() => {
    fetchApps();
  }, []);

  async function fetchApps() {
    try {
      const appRef = collection(db, 'applications');
      const appQ = query(appRef, orderBy('createdAt', 'desc'));
      const appSnap = await getDocs(appQ);
      setApps(appSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'applications', id), { status });
      fetchApps();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'applications');
    }
  };

  const confirmDelete = async (id: string) => {
    try {
       await deleteDoc(doc(db, 'applications', id));
       setDeleteAppId(null);
       fetchApps();
    } catch (err) {
       handleFirestoreError(err, OperationType.DELETE, `applications/${id}`);
    }
  };

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold italic tracking-tight">Applications</h1>
          <div className="text-xs font-black text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-white/5 px-4 py-2 rounded-full uppercase tracking-widest">{apps.length} Total</div>
       </div>
        <div className="bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700/50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
          <table className="w-full text-left">
             <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700/50">
                <tr className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">
                   <th className="px-10 py-6">Applicant</th>
                   <th className="px-10 py-6">Program</th>
                   <th className="px-10 py-6">Status</th>
                   <th className="px-10 py-6 text-right">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                {apps.map(app => (
                   <tr key={app.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors">
                     <td className="px-10 py-8">
                        <div className="font-bold text-black dark:text-white">{app.fullName || app.userId}</div>
                        <div className="text-slate-950 dark:text-slate-100 text-xs mt-1 font-bold">{app.email || app.phone}</div>
                     </td>
                     <td className="px-10 py-8">
                        <div className="text-sm font-black text-slate-950 dark:text-slate-100">{app.courseId}</div>
                     </td>
                     <td className="px-10 py-8">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-tight ${
                          app.status === 'approved' ? 'bg-green-50 text-green-600' :
                          app.status === 'rejected' ? 'bg-red-50 text-red-600' :
                          'bg-yellow-50 text-yellow-600'
                        }`}>
                          {app.status || 'Pending'}
                        </span>
                     </td>
                     <td className="px-10 py-8 text-right">
                        <div className="flex justify-end gap-3 items-center">
                           <button onClick={() => handleUpdateStatus(app.id, 'approved')} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all" title="Approve"><CheckCircle className="w-5 h-5" /></button>
                           <button onClick={() => handleUpdateStatus(app.id, 'rejected')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Reject"><Clock className="w-5 h-5" /></button>
                           {deleteAppId === app.id ? (
                              <div className="flex items-center gap-2 ml-2 bg-red-50 dark:bg-red-950/30 p-1 rounded-xl">
                                 <button onClick={() => confirmDelete(app.id)} className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all">Yes, Delete</button>
                                 <button onClick={() => setDeleteAppId(null)} className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all">Cancel</button>
                              </div>
                           ) : (
                              <button onClick={() => setDeleteAppId(app.id)} className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all" title="Delete"><Trash2 className="w-5 h-5" /></button>
                           )}
                        </div>
                     </td>
                  </tr>
                ))}
                {apps.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-10 py-8 text-center text-slate-950 dark:text-slate-100 font-black">No applications found.</td>
                  </tr>
                )}
             </tbody>
          </table>
          </div>
       </div>
    </div>
  );
}

function AdminNotifications() {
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
      // Fetch unique course IDs from applications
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
       <h1 className="text-4xl font-bold">Notifications Board</h1>
       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 text-black dark:text-white">Create New Notification</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Title</label>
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
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Message</label>
                <textarea required rows={4} value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium resize-none text-black dark:text-white" />
             </div>
             <button disabled={loading} className="btn-primary py-4 px-8 justify-center disabled:opacity-50">
               {loading ? 'Posting...' : <><Send className="w-4 h-4 mr-2" /> Post Notification</>}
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

function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmAction, setConfirmAction] = useState<{action: () => void, message: string} | null>(null);

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'users');
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  async function handleToggleStatus(id: string, currentStatus: string) {
    const newStatus = currentStatus === 'inactive' ? 'active' : 'inactive';
    setConfirmAction({
      message: `Are you sure you want to ${newStatus === 'inactive' ? 'Deactivate' : 'Activate'} this user account?`,
      action: async () => {
        try {
          await updateDoc(doc(db, 'users', id), { status: newStatus });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${id}`);
        }
      }
    });
  }

  async function handleDeleteUser(id: string) {
    setConfirmAction({
      message: "WARNING: Are you sure you want to PERMANENTLY delete this user? Their account data AND login identity will be lost. (Soft-Deactivation is recommended instead)",
      action: async () => {
        try {
          // Temporarily disable the UI while deleting?
          if (!auth.currentUser) throw new Error("No authenticated user");
          const token = await auth.currentUser.getIdToken();
          
          const response = await fetch(`/api/admin/users/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || 'Failed to delete user on the backend');
          }

        } catch (err: any) {
          console.error("Failed to fully delete user via backend:", err);
          alert(`Failed to delete user: ${err.message}. Ensure FIREBASE_SERVICE_ACCOUNT_KEY is configured on the backend.`);
        }
      }
    });
  }

  return (
    <div className="space-y-8">
       <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold">User Management</h1>
       </div>
       <div className="bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700/50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
          <table className="w-full text-left">
             <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700/50">
                <tr className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">
                   <th className="px-10 py-6">User</th>
                   <th className="px-10 py-6">Role</th>
                   <th className="px-10 py-6">Status</th>
                   <th className="px-10 py-6">Department</th>
                   <th className="px-10 py-6 text-right">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors">
                     <td className="px-10 py-8">
                        <div className="flex items-center gap-4">
                           <div className="relative">
                              <img src={u.photoURL || `https://ui-avatars.com/api/?name=${u.displayName || 'U'}&background=random`} className={`w-10 h-10 rounded-xl ${u.status === 'inactive' ? 'grayscale opacity-50' : ''}`} alt="" />
                              {u.status === 'inactive' && (
                                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-slate-800"></div>
                              )}
                           </div>
                           <div>
                              <div className={`font-black ${u.status === 'inactive' ? 'text-slate-600 dark:text-slate-500 line-through' : 'text-slate-950 dark:text-white'}`}>{u.displayName || 'Untitled User'}</div>
                              <div className="text-slate-950 dark:text-slate-300 text-xs font-black">{u.email}</div>
                           </div>
                        </div>
                     </td>
                     <td className="px-10 py-8">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                          u.role === 'admin' ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                          u.role === 'staff' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                          'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                        }`}>
                          {u.role || 'student'}
                        </span>
                     </td>
                     <td className="px-10 py-8 text-sm">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                           u.status === 'inactive' ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50' : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50'
                        }`}>
                           {u.status === 'inactive' ? 'Deactivated' : 'Active'}
                        </span>
                     </td>
                     <td className="px-10 py-8 text-sm font-medium text-slate-600 dark:text-slate-300 truncate max-w-xs">{u.department || 'General'}</td>
                     <td className="px-10 py-8 text-right">
                        <div className="flex items-center justify-end gap-2">
                           {u.status === 'inactive' ? (
                             <button onClick={() => handleToggleStatus(u.id, u.status)} className="p-2 text-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors cursor-pointer" title="Activate Account">
                                <UserCheck className="w-5 h-5" />
                             </button>
                           ) : (
                             <button onClick={() => handleToggleStatus(u.id, u.status || 'active')} className="p-2 text-orange-400 hover:text-orange-600 dark:hover:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors cursor-pointer" title="Deactivate Account">
                                <Ban className="w-5 h-5" />
                             </button>
                           )}
                           <button onClick={() => handleDeleteUser(u.id)} className="p-2 text-red-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors cursor-pointer" title="Delete Account Permanently">
                              <Trash2 className="w-5 h-5" />
                           </button>
                        </div>
                     </td>
                  </tr>
                ))}
                {users.length === 0 && !loading && (
                  <tr><td colSpan={5} className="px-10 py-8 text-center text-slate-950 dark:text-slate-100 font-black">No users found.</td></tr>
                )}
             </tbody>
          </table>
          </div>
       </div>
       {confirmAction && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
           <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl max-w-sm w-full shadow-2xl">
             <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Confirm Action</h3>
             <p className="text-slate-600 dark:text-slate-400 mb-8">{confirmAction.message}</p>
             <div className="flex justify-end gap-3 hover:cursor-pointer">
               <button onClick={() => setConfirmAction(null)} className="px-6 py-2 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white transition-colors cursor-pointer">Cancel</button>
               <button onClick={() => { confirmAction.action(); setConfirmAction(null); }} className="px-6 py-2 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer">Confirm</button>
             </div>
           </div>
         </div>
       )}
    </div>
  );
}

function AdminProjects() {
  const [requests, setRequests] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);

  useEffect(() => {
    fetchRequests();
    fetchStaff();
  }, []);

  async function fetchStaff() {
    const q = query(collection(db, 'users'), where('role', 'in', ['staff', 'admin']));
    const snap = await getDocs(q);
    setStaff(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }

  async function fetchRequests() {
    const q = query(collection(db, 'project_requests'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    setRequests(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    await updateDoc(doc(db, 'project_requests', id), { status });
    fetchRequests();
  };

  const handleAssignStaff = async (id: string, staffId: string) => {
    await updateDoc(doc(db, 'project_requests', id), { assignedStaffId: staffId });
    fetchRequests();
  };

  return (
    <div className="space-y-8">
       <h1 className="text-4xl font-bold italic tracking-tight text-black dark:text-white">Project Requests</h1>
       <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[3rem] overflow-hidden shadow-sm">
          <table className="w-full text-left">
             <thead className="bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800">
                <tr className="text-xs font-black uppercase tracking-widest text-black dark:text-white">
                   <th className="px-10 py-6">Customer / Student</th>
                   <th className="px-10 py-6">Description</th>
                   <th className="px-10 py-6">Status</th>
                   <th className="px-10 py-6">Assign To</th>
                   <th className="px-10 py-6 text-right">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {requests.map(req => (
                  <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                     <td className="px-10 py-8">
                        <div className="font-bold text-slate-800">{req.name}</div>
                        <div className="text-slate-950 dark:text-slate-100 text-xs mt-1 font-black">{req.email}</div>
                        <div className="text-[10px] text-brand-600 font-bold mt-2">ID: {req.trackingId}</div>
                     </td>
                     <td className="px-10 py-8 max-w-sm">
                        <div className="text-xs text-slate-500 line-clamp-2">{req.description}</div>
                     </td>
                     <td className="px-10 py-8">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-tight ${
                          req.status === 'completed' ? 'bg-green-50 text-green-600' :
                          req.status === 'in-progress' ? 'bg-blue-50 text-blue-600' :
                          'bg-yellow-50 text-yellow-600'
                        }`}>
                          {req.status}
                        </span>
                     </td>
                     <td className="px-10 py-8">
                        <select 
                          value={req.assignedStaffId || ''} 
                          onChange={(e) => handleAssignStaff(req.id, e.target.value)}
                          className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                        >
                          <option value="">Unassigned</option>
                          {staff.map(s => (
                            <option key={s.id} value={s.id}>{s.displayName || s.email}</option>
                          ))}
                        </select>
                     </td>
                     <td className="px-10 py-8 text-right">
                        <div className="flex justify-end gap-3 font-bold text-[10px] uppercase tracking-widest">
                           <button onClick={() => handleUpdateStatus(req.id, 'approved')} className="text-green-600 hover:underline">Approve</button>
                           <button onClick={() => handleUpdateStatus(req.id, 'rejected')} className="text-red-600 hover:underline">Reject</button>
                        </div>
                     </td>
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr><td colSpan={5} className="p-10 text-center text-slate-950 dark:text-slate-100 font-black">No project requests found.</td></tr>
                )}
             </tbody>
          </table>
       </div>
    </div>
  );
}

import { syncDefaultCourses } from '../syncCourses';

function AdminCourseManager() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [moduleError, setModuleError] = useState<string | null>(null);
  const [deleteModuleId, setDeleteModuleId] = useState<string | null>(null);
  const [readerModule, setReaderModule] = useState<any | null>(null);

  useEffect(() => {
    fetchCourses();
    fetchStaff();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      setModuleError(null);
      fetchModules(selectedCourseId);
    }
  }, [selectedCourseId]);

  async function fetchStaff() {
    const q = query(collection(db, 'users'), where('role', 'in', ['staff', 'admin']));
    const snap = await getDocs(q);
    setStaff(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }

  async function fetchCourses() {
    const snap = await getDocs(collection(db, 'courses'));
    let fetchedCourses = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    
    // Auto-sync defaults if empty
    if (fetchedCourses.length === 0) {
      setIsSyncing(true);
      await syncDefaultCourses();
      const newSnap = await getDocs(collection(db, 'courses'));
      fetchedCourses = newSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setIsSyncing(false);
    }
    
    setCourses(fetchedCourses);
  }

  async function fetchModules(courseId: string) {
    const q = query(collection(db, 'course_modules'), where('courseId', '==', courseId));
    const snap = await getDocs(q);
    const fetched = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    
    // Sort safely locally
    fetched.sort((a: any, b: any) => {
      const orderA = typeof a.order === 'number' ? a.order : parseInt(a.order) || 0;
      const orderB = typeof b.order === 'number' ? b.order : parseInt(b.order) || 0;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return (a.title || '').localeCompare(b.title || '');
    });
    setModules(fetched);
  }

  const [newCourse, setNewCourse] = useState({ title: '', description: '', category: 'Engineering', level: 'Intermediate' });
  const [newModule, setNewModule] = useState({ title: '', content: '', order: 1 });

  async function handleAddCourse(e: React.FormEvent) {
    e.preventDefault();
    await addDoc(collection(db, 'courses'), { ...newCourse, createdAt: serverTimestamp() });
    setNewCourse({ title: '', description: '', category: 'Engineering', level: 'Intermediate' });
    fetchCourses();
  }

  async function handleAddModule(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCourseId) return;

    const trimmedTitle = newModule.title.trim();
    if (!trimmedTitle) return;

    const isDuplicate = modules.some(mod => mod.title.trim().toLowerCase() === trimmedTitle.toLowerCase());
    if (isDuplicate) {
      setModuleError("A module with this title already exists in this course.");
      return;
    }

    setModuleError(null);
    try {
      await addDoc(collection(db, 'course_modules'), { 
        title: trimmedTitle,
        content: newModule.content,
        order: newModule.order || (modules.length + 1),
        courseId: selectedCourseId, 
        createdAt: serverTimestamp() 
      });
      setNewModule({ title: '', content: '', order: modules.length + 2 });
      fetchModules(selectedCourseId);
    } catch (err) {
      console.error(err);
      setModuleError("Failed to add module. Please try again.");
    }
  }

  async function handleDeleteModule(moduleId: string) {
    try {
      await deleteDoc(doc(db, 'course_modules', moduleId));
      if (selectedCourseId) {
        fetchModules(selectedCourseId);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `course_modules/${moduleId}`);
    } finally {
      setDeleteModuleId(null);
    }
  }

  const handleAssignInstructor = async (courseId: string, instructorId: string) => {
    await updateDoc(doc(db, 'courses', courseId), { instructorId });
    fetchCourses();
  };

  const handleToggleCourseStatus = async (courseId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'closed' ? 'open' : 'closed';
      await updateDoc(doc(db, 'courses', courseId), { status: newStatus });
      fetchCourses();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `courses/${courseId}`);
    }
  };

  return (
    <div className="space-y-12">
       <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold">Course Management</h1>
       </div>

       {/* Course Creation */}
       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 p-8 shadow-sm text-black dark:text-white">
          <h2 className="text-xl font-bold mb-6">Create New Course</h2>
          <form onSubmit={handleAddCourse} className="space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <input required type="text" placeholder="Course Title" value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder:text-black dark:placeholder:text-white text-black dark:text-white" />
                 <div className="grid grid-cols-2 gap-4">
                     <select value={newCourse.category} onChange={e => setNewCourse({...newCourse, category: e.target.value})} className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl font-bold appearance-none text-black dark:text-white">
                        <option value="Engineering">Engineering</option>
                        <option value="Software">Software</option>
                        <option value="Design">Design</option>
                        <option value="Business">Business</option>
                     </select>
                     <select value={newCourse.level} onChange={e => setNewCourse({...newCourse, level: e.target.value})} className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl font-bold appearance-none text-black dark:text-white">
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                     </select>
                  </div>
              </div>
             <textarea required placeholder="Description" value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl font-medium resize-none placeholder:text-black dark:placeholder:text-white text-black dark:text-white" rows={2} />
             <button className="btn-primary w-full py-4 rounded-xl">Create Course</button>
          </form>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Course List */}
          <div className="space-y-4">
             <div className="flex justify-between items-center px-4">
                <h3 className="font-black text-slate-900 dark:text-slate-100 uppercase tracking-widest text-xs">Available Courses</h3>
                <button 
                  onClick={async () => {
                    setIsSyncing(true);
                    await syncDefaultCourses();
                    await fetchCourses();
                    setIsSyncing(false);
                  }}
                  disabled={isSyncing}
                  className="text-xs font-bold text-brand-600 hover:text-brand-700 disabled:opacity-50"
                >
                  {isSyncing ? 'Syncing...' : 'Sync Default Courses'}
                </button>
             </div>
             {courses.map(course => (
               <div key={course.id} className={`p-6 rounded-[2rem] border transition-all cursor-pointer ${
                 selectedCourseId === course.id ? 'bg-brand-900 text-white border-brand-900 shadow-xl' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-100 dark:border-slate-700 hover:border-brand-200 dark:hover:border-brand-700'
               }`} onClick={() => setSelectedCourseId(course.id)}>
                  <div className="flex justify-between items-start mb-4">
                     <div>
                        <div className="font-bold text-lg">{course.title}</div>
                        <div className={`text-[10px] font-black uppercase tracking-widest mt-1 flex items-center gap-2 flex-wrap ${selectedCourseId === course.id ? 'text-white/80' : 'text-slate-600 dark:text-slate-400'}`}>
                           <span>{course.level || 'Intermediate'} • {course.category}</span>
                           <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                             course.status === 'closed' 
                               ? 'bg-rose-500/25 text-rose-500 border border-rose-500/30' 
                               : 'bg-green-500/25 text-green-600 border border-green-500/20'
                           }`}>
                             {course.status === 'closed' ? 'Closed' : 'Open'}
                           </span>
                        </div>
                     </div>
                     <Layers className={`w-5 h-5 shrink-0 ${selectedCourseId === course.id ? 'text-white/50' : 'text-slate-300 dark:text-slate-500'}`} />
                  </div>
                  {course.description && (
                     <p className={`text-sm mb-4 line-clamp-2 ${selectedCourseId === course.id ? 'text-white/90' : 'text-slate-600 dark:text-slate-400'}`}>
                        {course.description}
                     </p>
                  )}
                  <div className="space-y-4">
                     <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-end justify-between">
                        <div className="flex-1">
                           <label className={`text-[10px] font-black uppercase tracking-wider block mb-1.5 ${selectedCourseId === course.id ? 'text-white/80' : 'text-slate-500'}`}>
                             Instructor Assignment
                           </label>
                           <select 
                             value={course.instructorId || ''} 
                             onClick={e => e.stopPropagation()}
                             onChange={(e) => handleAssignInstructor(course.id, e.target.value)}
                             className={`w-full px-4 py-2.5 text-xs font-bold rounded-lg border focus:outline-none ${
                               selectedCourseId === course.id ? 'bg-white/10 border-white/20 text-white [&>option]:text-black' : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                             }`}
                           >
                             <option value="">No Instructor</option>
                             {staff.map(s => (
                               <option key={s.id} value={s.id}>{s.displayName || s.email}</option>
                             ))}
                           </select>
                        </div>
                        
                        <div className="flex flex-col select-none shrink-0" onClick={e => e.stopPropagation()}>
                           <label className={`text-[10px] font-black uppercase tracking-wider block mb-1.5 ${selectedCourseId === course.id ? 'text-white/80' : 'text-slate-500'}`}>
                             Enrollment Control
                           </label>
                           <button
                             type="button"
                             onClick={(e) => {
                               e.stopPropagation();
                               handleToggleCourseStatus(course.id, course.status || 'open');
                             }}
                             className={`px-4 py-2.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all duration-300 active:scale-95 shadow-sm inline-flex items-center gap-1.5 cursor-pointer border ${
                               course.status === 'closed'
                                 ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-600 shadow-rose-500/20'
                                 : 'bg-green-500 hover:bg-green-600 text-white border-green-600 shadow-green-500/20'
                             }`}
                           >
                             {course.status === 'closed' ? (
                               <>
                                 <Ban className="w-3.5 h-3.5" /> Open Course
                               </>
                             ) : (
                               <>
                                 <CheckCircle className="w-3.5 h-3.5" /> Close Course
                               </>
                             )}
                           </button>
                        </div>
                     </div>
                  </div>
               </div>
             ))}
             {courses.length === 0 && <p className="text-black dark:text-white font-black italic text-center py-12">No courses available.</p>}
          </div>

          {/* Module Management */}
          <div className="space-y-8">
             {selectedCourseId ? (
               <>
                 <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 p-8 shadow-sm text-black dark:text-white">
                    <h2 className="text-xl font-bold mb-6">Add Lesson Module</h2>
                    <form onSubmit={handleAddModule} className="space-y-4">
                       <input 
                          required 
                          type="text" 
                          placeholder="Module Title" 
                          value={newModule.title} 
                          onChange={e => {
                            setModuleError(null);
                            setNewModule({...newModule, title: e.target.value});
                          }} 
                          className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder:text-black dark:placeholder:text-white text-black dark:text-white" 
                       />
                       {moduleError && (
                          <p id="module-error-msg" className="text-xs text-red-500 font-bold px-2">{moduleError}</p>
                       )}
                       <textarea required placeholder="Lesson Content (Markdown supported)" value={newModule.content} onChange={e => setNewModule({...newModule, content: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl font-medium resize-none placeholder:text-black dark:placeholder:text-white text-black dark:text-white" rows={10} />
                       <button className="btn-primary w-full py-4 rounded-xl font-bold text-sm">Add Module To Course</button>
                    </form>
                 </div>

                 <div className="space-y-4">
                    <h3 className="font-black text-slate-900 dark:text-slate-100 uppercase tracking-widest text-xs px-4">Course modules</h3>
                    {modules.map((mod, idx) => (
                      <div key={mod.id} className="p-6 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl flex items-center gap-6 text-black dark:text-white">
                         <div className="w-10 h-10 bg-slate-50 dark:bg-slate-900 text-slate-950 dark:text-slate-100 font-black rounded-full flex items-center justify-center shrink-0">{idx + 1}</div>
                         <div className="flex-grow min-w-0">
                            <h4 className="font-bold text-black dark:text-white">{mod.title}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold line-clamp-1 mt-1">{mod.content}</p>
                            <button
                               type="button"
                               onClick={() => setReaderModule(mod)}
                               className="text-xs font-black text-brand-600 hover:text-brand-500 dark:text-brand-300 dark:hover:text-brand-200 mt-2 flex items-center gap-1 cursor-pointer transition-transform duration-200 active:scale-95"
                            >
                               Read More &rarr;
                            </button>
                         </div>
                         <button 
                            type="button"
                            onClick={() => setDeleteModuleId(mod.id)}
                            className="p-2 text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                            title="Delete Module"
                         >
                            <Trash2 className="w-5 h-5" />
                         </button>
                      </div>
                    ))}
                    {modules.length === 0 && <p className="text-black dark:text-white font-black italic text-center py-12">No modules added to this course yet.</p>}

                    {/* Module Deletion Modal */}
                    {deleteModuleId && (
                      <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl max-w-sm w-full shadow-2xl border border-slate-100 dark:border-slate-800 text-black dark:text-white">
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Delete Module?</h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-8 leading-relaxed font-semibold">
                            Are you sure you want to delete this module? This action cannot be undone.
                          </p>
                          <div className="flex justify-end gap-3">
                            <button 
                              type="button"
                              onClick={() => setDeleteModuleId(null)} 
                              className="px-5 py-2.5 rounded-xl font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white transition-all cursor-pointer text-xs uppercase tracking-wider"
                            >
                              Cancel
                            </button>
                            <button 
                              type="button"
                              onClick={() => handleDeleteModule(deleteModuleId)} 
                              className="px-5 py-2.5 rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white transition-all shadow-lg shadow-red-600/20 cursor-pointer text-xs uppercase tracking-wider"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Module Detailed Reader Modal */}
                    {readerModule && (
                      <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                        <div className="bg-white dark:bg-slate-900 rounded-[2rem] max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col shadow-2xl border border-slate-100 dark:border-slate-800 text-black dark:text-white">
                          
                          {/* Modal Header */}
                          <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-800/50">
                            <div>
                              <span className="text-[10px] font-black uppercase text-brand-600 dark:text-brand-450 tracking-wider">Lesson Course Module</span>
                              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">{readerModule.title}</h3>
                            </div>
                            <button 
                              type="button"
                              onClick={() => setReaderModule(null)} 
                              className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                              title="Close Reader"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                          
                          {/* Modal Scrollable Content */}
                          <div className="p-8 overflow-y-auto flex-grow text-slate-700 dark:text-slate-300">
                            <p className="whitespace-pre-wrap font-semibold leading-relaxed text-sm">{readerModule.content}</p>
                          </div>
                          
                          {/* Footer */}
                          <div className="px-8 py-6 border-t border-slate-100 dark:border-slate-800 flex justify-end shrink-0 bg-slate-50 dark:bg-slate-800/50">
                            <button 
                              type="button"
                              onClick={() => setReaderModule(null)} 
                              className="px-6 py-3 rounded-xl font-bold bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 transition-all cursor-pointer text-xs uppercase tracking-wider font-bold shadow-md"
                            >
                              Close Lesson
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                 </div>
               </>
             ) : (
               <div className="h-full flex items-center justify-center border-4 border-dashed border-slate-100 dark:border-slate-700 rounded-[3rem] text-black dark:text-white font-bold uppercase tracking-widest text-center p-12">
                  Select a course to manage modules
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

function AdminResults() {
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
                        <span className="text-xs font-black text-brand-600 uppercase tracking-widest">Result Line #{idx + 1}</span>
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

function AdminPortfolioManager() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'Software',
    tech: '',
    img: '',
    link: ''
  });

  useEffect(() => {
    fetchPortfolio();
  }, []);

  async function fetchPortfolio() {
    try {
      const q = query(collection(db, 'portfolio'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'portfolio'), {
        ...formData,
        createdAt: serverTimestamp()
      });
      setFormData({ title: '', category: 'Software', tech: '', img: '', link: '' });
      fetchPortfolio();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'portfolio');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDoc(doc(db, 'portfolio', id));
      fetchPortfolio();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `portfolio/${id}`);
    }
  }

  return (
    <div className="space-y-8 max-w-5xl">
       <h1 className="text-4xl font-bold">Portfolio Manager</h1>
       
       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 text-black dark:text-white">Add Project to Portfolio</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Project Title</label>
                   <input required type="text" placeholder="e.g. EcoTrack Mobile" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Category</label>
                   <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold appearance-none text-black dark:text-white">
                      <option value="Software">Software</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Mobile App">Mobile App</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Web App">Web App</option>
                   </select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Technologies</label>
                   <input required type="text" placeholder="e.g. React, Node.js" value={formData.tech} onChange={e => setFormData({...formData, tech: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Image URL</label>
                   <input required type="url" placeholder="https://..." value={formData.img} onChange={e => setFormData({...formData, img: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">External Link (Optional)</label>
                   <input type="url" placeholder="https://..." value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
             </div>
             <button disabled={loading} className="btn-primary py-4 px-8 justify-center disabled:opacity-50">
               {loading ? 'Uploading...' : <><Rocket className="w-4 h-4 mr-2" /> Add to Portfolio</>}
             </button>
          </form>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(p => (
            <div key={p.id} className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-md transition-all group">
               <div className="relative aspect-video overflow-hidden">
                  <img src={p.img} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-4 right-4 flex gap-2">
                     <button onClick={() => handleDelete(p.id)} className="p-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur text-red-500 rounded-xl shadow-lg border border-red-50 dark:border-red-900/20 hover:bg-red-50 dark:hover:bg-red-900/40 transition-colors">
                        <Trash2 className="w-4 h-4" />
                     </button>
                  </div>
               </div>
               <div className="p-6">
                  <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 mb-2 font-bold text-[9px] uppercase tracking-widest">
                    <Rocket className="w-3 h-3" /> {p.category}
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-white mb-1">{p.title}</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 truncate">Built with: {p.tech}</p>
               </div>
            </div>
          ))}
          {projects.length === 0 && <p className="text-slate-400 italic py-8 text-center col-span-full">Portfolio is currently empty.</p>}
       </div>
    </div>
  );
}

function AdminCommunityManager() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    try {
      const q = query(collection(db, 'community_posts'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this community post?")) return;
    try {
      await deleteDoc(doc(db, 'community_posts', id));
      fetchPosts();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `community_posts/${id}`);
    }
  }

  return (
    <div className="space-y-8 max-w-5xl">
       <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold">Community Hub Posts</h1>
          <Link to="/community" className="btn-primary py-3 px-6 text-sm flex items-center gap-2">
             <Plus className="w-5 h-5" /> Go to Hub
          </Link>
       </div>
       
       <div className="bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700/50 overflow-hidden shadow-sm">
          <table className="w-full text-left">
             <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700/50">
                <tr className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">
                   <th className="px-10 py-6">Author</th>
                   <th className="px-10 py-6">Post Details</th>
                   <th className="px-10 py-6">Category</th>
                   <th className="px-10 py-6 text-right">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                {posts.map(post => (
                  <tr key={post.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02] transition-colors">
                     <td className="px-10 py-8">
                        <div className="flex items-center gap-3">
                           <img src={post.authorPhoto || `https://ui-avatars.com/api/?name=${post.authorName}&background=random`} className="w-10 h-10 rounded-xl" alt="" />
                           <div>
                              <div className="font-bold text-black dark:text-white">{post.authorName}</div>
                              <div className="text-[10px] font-black text-slate-950 dark:text-slate-100 uppercase">{post.authorRole}</div>
                           </div>
                        </div>
                     </td>
                     <td className="px-10 py-8 max-w-md">
                        <div className="font-bold text-slate-800 dark:text-white mb-1 line-clamp-1">{post.title}</div>
                        <div className="text-xs text-slate-500 line-clamp-1">{post.content}</div>
                     </td>
                     <td className="px-10 py-8">
                        <span className="px-3 py-1 bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 rounded-full text-[10px] font-bold uppercase tracking-widest">{post.category}</span>
                     </td>
                     <td className="px-10 py-8 text-right">
                        <button onClick={() => handleDelete(post.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors group" title="Delete Community Post">
                           <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </button>
                     </td>
                  </tr>
                ))}
                {posts.length === 0 && (
                  <tr><td colSpan={4} className="p-10 text-center text-slate-400">No community posts found.</td></tr>
                )}
             </tbody>
          </table>
       </div>
    </div>
  );
}

function AdminBlogManager() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ title: '', excerpt: '', content: '', coverImage: '' });

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    try {
      const q = query(collection(db, 'blog'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'blog'), {
        ...formData,
        authorName: 'Admin',
        readTime: '5 min read',
        createdAt: serverTimestamp()
      });
      setFormData({ title: '', excerpt: '', content: '', coverImage: '' });
      fetchPosts();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'blog');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDoc(doc(db, 'blog', id));
      fetchPosts();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `blog/${id}`);
    }
  }

  return (
    <div className="space-y-8 max-w-5xl">
       <h1 className="text-4xl font-bold">Blog Manager</h1>
       
       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 text-black dark:text-white">New Blog Post</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Post Title</label>
                   <input required type="text" placeholder="Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Cover Image URL</label>
                   <input required type="url" placeholder="https://..." value={formData.coverImage} onChange={e => setFormData({...formData, coverImage: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Excerpt</label>
                <textarea required rows={2} placeholder="Short summary..." value={formData.excerpt} onChange={e => setFormData({...formData, excerpt: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium resize-none text-black dark:text-white" />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Content</label>
                <textarea required rows={5} placeholder="Full blog content..." value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium resize-none text-black dark:text-white" />
             </div>
             <button disabled={loading} className="btn-primary py-4 px-8 justify-center disabled:opacity-50">
               {loading ? 'Publishing...' : <><MessageSquare className="w-4 h-4 mr-2" /> Publish Post</>}
             </button>
          </form>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map(p => (
            <div key={p.id} className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2rem] overflow-hidden shadow-sm flex flex-col">
               <div className="relative aspect-video">
                  <img src={p.coverImage} alt={p.title} className="w-full h-full object-cover" />
               </div>
               <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-bold text-slate-800 dark:text-white mb-2">{p.title}</h3>
                  <p className="text-sm text-slate-950 dark:text-slate-100 font-black flex-1 mb-4">{p.excerpt}</p>
                  <div className="flex justify-end pt-4 border-t border-slate-50 dark:border-slate-700/50">
                     <button onClick={() => handleDelete(p.id)} className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors">
                        <Trash2 className="w-4 h-4" /> Delete Post
                     </button>
                  </div>
               </div>
            </div>
          ))}
          {posts.length === 0 && <p className="text-slate-400 py-8 col-span-full">No blog posts found.</p>}
       </div>
    </div>
  );
}

function AdminCertificateManager() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [emailStatus, setEmailStatus] = useState<string>('');
  const [formData, setFormData] = useState({ 
    studentId: '',
    studentName: '', 
    studentEmail: '', 
    courseName: '', 
    issueDate: new Date().toISOString().split('T')[0], 
    credentialId: `YEO-${Date.now().toString().slice(-6)}`
  });

  useEffect(() => {
    fetchCertificates();
    fetchStudents();
    fetchCourses();
  }, []);

  async function fetchCourses() {
    try {
      const snap = await getDocs(collection(db, 'courses'));
      setCourses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchStudents() {
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'student'));
      const snap = await getDocs(q);
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchCertificates() {
    try {
      const q = query(collection(db, 'certificates'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setCertificates(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  const handleStudentSelect = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (student) {
      setFormData({
        ...formData,
        studentId: student.id,
        studentName: student.displayName || `${student.firstName} ${student.lastName}`.trim() || 'Student',
        studentEmail: student.email || ''
      });
    } else {
      setFormData({
        ...formData,
        studentId: '',
        studentName: '',
        studentEmail: ''
      });
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setEmailStatus('');
    try {
      const certDocId = formData.credentialId.trim();
      const docRef = doc(db, 'certificates', certDocId);
      await setDoc(docRef, {
        userId: formData.studentId,
        studentName: formData.studentName,
        studentEmail: formData.studentEmail,
        courseName: formData.courseName,
        issueDate: formData.issueDate,
        credentialId: formData.credentialId,
        createdAt: serverTimestamp()
      });
      
      const certificateLink = `${window.location.origin}/certificate/${certDocId}`;
      const verificationLink = `${window.location.origin}/verify?id=${formData.credentialId}`;
      
      if (formData.studentEmail) {
        setEmailStatus('Sending email...');
        const emailSent = await sendCertificateEmail(
          formData.studentEmail,
          formData.studentName,
          formData.courseName,
          formData.credentialId,
          certificateLink,
          verificationLink,
          formData.issueDate
        );
        if (emailSent) {
          setEmailStatus('Email sent successfully!');
        } else {
          setEmailStatus('Certificate stored, but failed to send email. Ensure VITE_EMAILJS is configured.');
        }
      }

      setFormData({ 
        studentName: '', 
        studentEmail: '', 
        courseName: '', 
        issueDate: new Date().toISOString().split('T')[0], 
        credentialId: `YEO-${Date.now().toString().slice(-6)}`
      });
      fetchCertificates();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'certificates');
    } finally {
      setLoading(false);
      setTimeout(() => setEmailStatus(''), 5000);
    }
  }

  async function handleSendEmail(cert: any) {
    if (!cert.studentEmail) {
       alert("No email address associated with this certificate.");
       return;
    }
    const certificateLink = `${window.location.origin}/certificate/${cert.id}`;
    const verificationLink = `${window.location.origin}/verify?id=${cert.credentialId}`;
    const sent = await sendCertificateEmail(
      cert.studentEmail,
      cert.studentName,
      cert.courseName,
      cert.credentialId,
      certificateLink,
      verificationLink,
      cert.issueDate
    );
    if (sent) alert("Email sent successfully!");
    else alert("Failed to send email. Ensure EmailJS is configured correctly.");
  }

  async function handleDelete(id: string) {
    try {
      await deleteDoc(doc(db, 'certificates', id));
      fetchCertificates();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `certificates/${id}`);
    }
  }

  return (
    <div className="space-y-8 max-w-5xl">
       <h1 className="text-4xl font-bold">Certificate Manager</h1>
       
       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 text-black dark:text-white">Issue New Certificate</h2>
          {emailStatus && (
            <div className={`mb-6 p-4 rounded-xl text-sm font-bold ${emailStatus.includes('failed') ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600'}`}>
               {emailStatus}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 lg:col-span-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Select Registered Student (Optional)</label>
                   <select 
                    value={formData.studentId} 
                    onChange={e => handleStudentSelect(e.target.value)}
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white"
                   >
                     <option value="">-- Manual Entry / Not Registered --</option>
                     {students.map(s => (
                       <option key={s.id} value={s.id}>{s.displayName || s.email} ({s.email})</option>
                     ))}
                   </select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Student Name</label>
                   <input required type="text" placeholder="John Doe" value={formData.studentName} onChange={e => setFormData({...formData, studentName: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Student Email</label>
                   <input required type="email" placeholder="john@example.com" value={formData.studentEmail} onChange={e => setFormData({...formData, studentEmail: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Course Name</label>
                   <select required value={formData.courseName} onChange={e => setFormData({...formData, courseName: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white appearance-none">
                      <option value="" className="text-black dark:text-white dark:bg-slate-900">Select Course</option>
                      {courses.map(c => (
                        <option key={c.id} value={c.title || c.id} className="text-black dark:text-white dark:bg-slate-900">{c.title}</option>
                      ))}
                   </select>
                </div>
                <div className="space-y-2 md:col-span-1">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Credential ID</label>
                   <input required type="text" placeholder="YEO-XXXXX" value={formData.credentialId} onChange={e => setFormData({...formData, credentialId: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
                <div className="space-y-2 md:col-span-2 text-right">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200 mr-4">Issue Date</label>
                   <input required type="date" value={formData.issueDate} onChange={e => setFormData({...formData, issueDate: e.target.value})} className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
             </div>
             <button disabled={loading} className="btn-primary w-full py-4 px-8 justify-center disabled:opacity-50 mt-4 leading-relaxed font-medium">
                {loading ? 'Issuing...' : <><Award className="w-5 h-5 mr-3" /> Issue Certificate & Send Email</>}
             </button>
          </form>
       </div>

       <div className="bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700/50 overflow-hidden shadow-sm flex flex-col flex-1">
          <div className="overflow-x-auto">
          <table className="w-full text-left">
             <thead className="bg-slate-50 dark:bg-slate-900/20 border-b border-slate-100 dark:border-slate-700/50">
                <tr className="text-xs font-black uppercase tracking-widest text-slate-950 dark:text-slate-100">
                   <th className="px-8 py-6">Student</th>
                   <th className="px-8 py-6">Course</th>
                   <th className="px-8 py-6">Credential ID</th>
                   <th className="px-8 py-6">Issue Date</th>
                   <th className="px-8 py-6 text-right">Actions</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                {certificates.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                     <td className="px-8 py-6 font-bold text-black dark:text-white">
                       <div>{c.studentName}</div>
                       <div className="text-xs text-slate-500 font-medium">{c.studentEmail}</div>
                     </td>
                     <td className="px-8 py-6 font-medium text-slate-600 dark:text-slate-300">{c.courseName}</td>
                     <td className="px-8 py-6 font-mono text-sm text-brand-600 dark:text-brand-400">{c.credentialId}</td>
                     <td className="px-8 py-6 text-sm text-slate-500">{c.issueDate}</td>
                     <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                           <button onClick={() => handleSendEmail(c)} className="p-2 text-brand-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/40 rounded-lg title='Resend Email'">
                              <Send className="w-5 h-5" />
                           </button>
                           <button onClick={() => handleDelete(c.id)} className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/40 rounded-lg">
                              <Trash2 className="w-5 h-5" />
                           </button>
                        </div>
                     </td>
                  </tr>
                ))}
                {certificates.length === 0 && (
                   <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-950 dark:text-slate-100 font-black">No certificates found.</td>
                   </tr>
                )}
             </tbody>
          </table>
          </div>
       </div>
    </div>
  );
}

function AdminAnnouncements() {
  const { profile } = useAuth();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [formData, setFormData] = useState({ title: '', message: '', priority: 'medium' });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  async function fetchAnnouncements() {
    try {
      const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setAnnouncements(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || !profile.uid) {
       alert("You must be logged in as an admin to post announcements.");
       return;
    }
    setIsPosting(true);
    try {
      const announcementData = {
        title: formData.title,
        message: formData.message,
        priority: formData.priority,
        authorId: profile.uid,
        authorName: profile.displayName || profile.firstName || 'Admin',
        createdAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'announcements'), announcementData);
      setFormData({ title: '', message: '', priority: 'medium' });
      fetchAnnouncements();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'announcements');
    } finally {
      setIsPosting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await deleteDoc(doc(db, 'announcements', id));
      fetchAnnouncements();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `announcements/${id}`);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
       <h1 className="text-4xl font-bold">Announcements</h1>
       <div className="bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700 p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 text-black dark:text-white">Post New Announcement</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Title</label>
                   <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-200">Priority</label>
                   <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold appearance-none text-black dark:text-white">
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                   </select>
                </div>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Message</label>
                <textarea required rows={4} value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium resize-none text-black dark:text-white" />
             </div>
             <button disabled={isPosting} className="btn-primary py-4 px-8 justify-center disabled:opacity-50">
               {isPosting ? 'Posting...' : <><Send className="w-4 h-4 mr-2" /> Post Announcement</>}
             </button>
          </form>
       </div>

       <div className="space-y-4">
          <h2 className="text-xl font-bold pt-4 text-black dark:text-white">Live Announcements</h2>
          {announcements.map(a => (
            <div key={a.id} className="p-6 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl flex justify-between items-start shadow-sm group">
               <div className="flex-grow">
                  <div className="flex gap-3 items-center mb-2">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      a.priority === 'urgent' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' :
                      a.priority === 'high' ? 'bg-orange-500 text-white' :
                      a.priority === 'medium' ? 'bg-brand-600 text-white' :
                      'bg-slate-400 text-white'
                    }`}>{a.priority}</span>
                    <h3 className="font-bold text-lg text-black dark:text-white">{a.title}</h3>
                  </div>
                  <p className="text-slate-950 dark:text-slate-100 font-black text-sm mt-1 whitespace-pre-wrap">{a.message}</p>
                  <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-950 dark:text-slate-100 font-black uppercase tracking-widest">
                    <span>By {a.authorName}</span>
                    <span>•</span>
                    <span>{a.createdAt?.toDate?.().toLocaleDateString() || 'Just now'}</span>
                  </div>
               </div>
               <button onClick={() => handleDelete(a.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete Announcement">
                  <Trash2 className="w-5 h-5" />
               </button>
            </div>
          ))}
          {announcements.length === 0 && <p className="text-slate-500 italic">No global announcements posted.</p>}
       </div>
    </div>
  );
}

function AdminRecentUpdates() {
  const { profile } = useAuth();
  const [updates, setUpdates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  const getStaticLiveTime = () => {
    return new Date().toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const [formData, setFormData] = useState({ 
    title: '', 
    date: getStaticLiveTime() 
  });

  useEffect(() => {
    const q = query(collection(db, 'recent_updates'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      setUpdates(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => {
      console.error("Error fetching recent updates:", err);
    });
    return unsubscribe;
  }, []);

  const refreshTime = () => {
    setFormData(prev => ({ ...prev, date: getStaticLiveTime() }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || !profile.uid) {
       alert("You must be logged in as an admin to post recent updates.");
       return;
    }
    if (!formData.title.trim() || !formData.date.trim()) {
       alert("Please fill in all fields.");
       return;
    }
    setIsPosting(true);
    try {
      const updateData = {
        title: formData.title.trim(),
        date: formData.date.trim(),
        authorId: profile.uid,
        createdAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'recent_updates'), updateData);
      setFormData({ title: '', date: getStaticLiveTime() });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'recent_updates');
    } finally {
      setIsPosting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this recent update?")) return;
    try {
      await deleteDoc(doc(db, 'recent_updates', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `recent_updates/${id}`);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl text-slate-100">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
         <div>
           <span className="text-[10px] font-black tracking-widest text-blue-500 uppercase">SYSTEM FEED</span>
           <h1 className="text-4xl font-black uppercase tracking-tighter italic font-display">Recent Updates Manager</h1>
         </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 bg-white dark:bg-slate-800 rounded-[2.5rem] border border-slate-100 dark:border-slate-700/50 p-8 shadow-sm text-slate-900 dark:text-white">
             <h2 className="text-xl font-black uppercase tracking-tight mb-6 italic">Post New Update</h2>
             <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Update Title / Message</label>
                   <input 
                      required 
                      type="text" 
                      value={formData.title} 
                      onChange={e => setFormData({...formData, title: e.target.value})} 
                      placeholder="e.g., New Courses Available or Platform Upgrade Live"
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-400 font-bold text-slate-900 dark:text-white" 
                   />
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex justify-between items-center">
                     <span>Static Live Time</span>
                     <button 
                       type="button" 
                       onClick={refreshTime} 
                       className="text-blue-500 hover:text-blue-600 transition-colors uppercase tracking-widest font-black text-[9px] cursor-pointer"
                     >
                       Refresh Static Time
                     </button>
                   </label>
                   <input 
                      required 
                      type="text" 
                      value={formData.date} 
                      onChange={e => setFormData({...formData, date: e.target.value})} 
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-400 font-mono font-bold text-slate-900 dark:text-white" 
                   />
                   <p className="text-[10px] text-slate-400 font-bold italic">
                     Stored as static text. Never dynamically changes when loaded by a user.
                   </p>
                </div>

                <button 
                   disabled={isPosting} 
                   className="btn-primary w-full py-4 px-8 justify-center disabled:opacity-50 text-xs font-black uppercase tracking-widest cursor-pointer"
                >
                  {isPosting ? 'Posting...' : <><Send className="w-4 h-4 mr-2" /> Broadcast Update</>}
                </button>
             </form>
          </div>

          <div className="bg-slate-100 dark:bg-slate-950/40 p-6 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 max-h-[300px] flex flex-col justify-between">
             <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-blue-500 mb-4 block">Feed Preview</span>
                <div className="p-4 bg-sky-50 dark:bg-blue-600/10 rounded-2xl border border-blue-100 dark:border-blue-500/20 shadow-sm">
                   <p className="text-slate-800 dark:text-slate-100 text-sm font-black italic">
                     {formData.title || "Your update text goes here..."}
                   </p>
                   <p className="text-[10px] uppercase font-black tracking-widest text-blue-500 mt-2">
                     {formData.date}
                   </p>
                </div>
             </div>
             <p className="text-[10px] text-slate-400 font-bold text-center mt-4">
                Real-time snapshot preview
             </p>
          </div>
       </div>

       <div className="space-y-4">
          <h2 className="text-xl font-black uppercase tracking-tight pt-4 italic">Active Updates Board</h2>
          <div className="grid grid-cols-1 gap-4">
             {updates.map((update) => (
               <div key={update.id} className="p-6 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl flex justify-between items-center shadow-sm group hover:border-blue-200 dark:hover:border-blue-500/30 transition-colors">
                  <div>
                     <p className="font-black text-slate-800 dark:text-slate-100 text-base italic">{update.title}</p>
                     <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">
                       <span className="text-blue-500 font-black font-mono">{update.date}</span>
                       <span>•</span>
                       <span>Static Live Time</span>
                     </div>
                  </div>
                  <button 
                     onClick={() => handleDelete(update.id)} 
                     className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors cursor-pointer" 
                     title="Delete Update Entry"
                  >
                     <Trash2 className="w-5 h-5" />
                  </button>
               </div>
             ))}
             {updates.length === 0 && (
                <div className="p-10 border-2 border-dashed border-slate-200 dark:border-slate-800 text-center rounded-2xl">
                   <p className="text-slate-400 font-bold italic text-sm">No live updates currently found. Dynamic fallbacks will render on Home page.</p>
                </div>
             )}
          </div>
       </div>
    </div>
  );
}

function AdminVirtualMeeting() {
  const { user } = useAuth();
  const [staffSession, setStaffSession] = useState<any>(null);
  const [staffTopic, setStaffTopic] = useState('');
  const [staffLink, setStaffLink] = useState('');
  const [staffAgenda, setStaffAgenda] = useState('');

  // Listen for General Staff Virtual Meeting
  useEffect(() => {
    const docRef = doc(db, 'live_classes', 'staff_general_meeting');
    const unsub = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setStaffSession(data);
        setStaffTopic(data.topic || '');
        setStaffLink(data.meetingLink || '');
        setStaffAgenda(data.agenda || '');
      } else {
        setStaffSession({ isLive: false, topic: '', meetingLink: '', agenda: '' });
      }
    }, (err) => {
      console.error("staff_general_meeting snapshot error:", err);
    });
    return () => unsub();
  }, []);

  const handleToggleStaffMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentlyLive = staffSession?.isLive || false;
    await setDoc(doc(db, 'live_classes', 'staff_general_meeting'), {
      isLive: !currentlyLive,
      topic: staffTopic || 'Staff Alignment Meeting',
      meetingLink: staffLink || 'https://meet.google.com/new',
      agenda: staffAgenda || 'Weekly operations review and task allocation.',
      updatedAt: serverTimestamp()
    }, { merge: true });
  };

  return (
    <div className="space-y-12 animate-fade-in text-black dark:text-white max-w-4xl">
       <div>
          <h1 className="text-4xl font-bold flex items-center gap-3 italic">
             <Video className="w-8 h-8 text-brand-600 animate-pulse" />
             Virtual Boardroom
          </h1>
          <p className="text-slate-900 dark:text-slate-200 font-extrabold italic mt-2">
             Configure, activate, and manage live links for instructors, managers, and Board of Directors meetings.
          </p>
       </div>

       <div>
          {/* Staff Virtual Meeting Section */}
          <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[3rem] p-10 shadow-sm space-y-6 relative overflow-hidden">
             <div className="flex justify-between items-start">
                <div>
                   <h2 className="text-xl font-bold text-black dark:text-white">💼 Staff Boardroom Virtual Meeting</h2>
                   <p className="text-xs text-slate-400 mt-1">Manage general meetings for instructors, managers, and administrative staff.</p>
                </div>
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                   staffSession?.isLive ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-600' : 'bg-slate-100 dark:bg-slate-900 text-slate-500'
                }`}>
                   {staffSession?.isLive ? '● Meeting On' : 'Offline'}
                </span>
             </div>

             <form onSubmit={handleToggleStaffMeeting} className="space-y-4">
                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase text-slate-400">Meeting Room Link (Meet, Teams, Zoom)</label>
                   <input 
                      type="text" 
                      value={staffLink} 
                      onChange={e => setStaffLink(e.target.value)} 
                      placeholder="https://meet.google.com/xxx-xxxx-xxx" 
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-semibold text-black dark:text-white border-slate-150"
                   />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase text-slate-400">Meeting Title</label>
                   <input 
                      type="text" 
                      value={staffTopic} 
                      onChange={e => setStaffTopic(e.target.value)} 
                      placeholder="e.g. Instructor Logistics and Curriculum Design Session" 
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-semibold text-black dark:text-white border-slate-150"
                   />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-black uppercase text-slate-400">Topic Agenda</label>
                   <textarea 
                      rows={3} 
                      value={staffAgenda} 
                      onChange={e => setStaffAgenda(e.target.value)} 
                      placeholder="Review upcoming cohorts, analyze student results, coordinate with developers..." 
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-semibold text-black dark:text-white border-slate-150"
                   />
                </div>

                <div className="flex gap-4 pt-4">
                   <button 
                      type="submit" 
                      className={`flex-1 py-4 rounded-2xl font-bold tracking-widest uppercase text-xs text-white transition-all ${
                         staffSession?.isLive ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-900 hover:bg-brand-850'
                      }`}
                   >
                      {staffSession?.isLive ? '⛔ End Boardmeeting' : '🚀 Open Active Boardroom'}
                   </button>
                   {staffSession?.isLive && (
                      <a 
                         href={staffSession.meetingLink} 
                         target="_blank" 
                         rel="noopener noreferrer" 
                         className="px-6 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl flex items-center justify-center hover:text-brand-600 text-black dark:text-white dark:hover:text-brand-400 transition-colors"
                         title="Enter Room"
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

function AdminCommunications() {
  const { user } = useAuth();
  const [staffs, setStaffs] = useState<any[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [chatMessage, setChatMessage] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', 'in', ['staff', 'admin']));
    const unsub = onSnapshot(q, (snap) => {
      const staffMembers = snap.docs.map(d => ({ id: d.id, uid: d.id, ...d.data() })).filter(u => u.uid !== user?.uid);
      setStaffs(staffMembers);
    }, (err) => {
      console.error(err);
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!selectedStaffId || !user) return;
    const chatId = [user.uid, selectedStaffId].sort().join('_');
    const q = query(collection(db, 'staff_admin_chats', chatId, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [selectedStaffId, user]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !selectedStaffId || !user) return;
    const chatId = [user.uid, selectedStaffId].sort().join('_');
    await addDoc(collection(db, 'staff_admin_chats', chatId, 'messages'), {
      text: chatMessage,
      senderId: user.uid,
      senderName: user.displayName || 'Admin',
      createdAt: serverTimestamp()
    });
    setChatMessage('');
  };

  const selectedStaff = staffs.find(s => s.uid === selectedStaffId);

  return (
    <div className="space-y-8">
       <div className="bg-white dark:bg-slate-800 rounded-[3rem] p-10 border border-slate-100 dark:border-slate-700/50 shadow-sm flex justify-between items-end">
         <div>
            <h1 className="text-4xl font-bold mb-4 font-display text-black dark:text-white tracking-tight">Communications</h1>
            <p className="text-slate-900 dark:text-slate-100 font-bold italic">Secure staff messaging portal.</p>
         </div>
         <MessageCircle className="w-16 h-16 text-brand-100 dark:text-brand-900/40" />
       </div>
       
       <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-4">
             <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-slate-200 px-4">Staff Directory</h3>
             <div className="h-[600px] overflow-y-auto space-y-3 p-2 bg-slate-50 dark:bg-slate-900 rounded-[3rem]">
               {staffs.map(s => (
                  <div key={s.uid} onClick={() => setSelectedStaffId(s.uid)} className={`p-6 rounded-[2.5rem] border transition-all cursor-pointer flex items-center gap-4 ${
                    selectedStaffId === s.uid ? 'bg-brand-900 border-brand-900 text-white shadow-xl' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700/50 hover:border-brand-200'
                  }`}>
                     <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm ${selectedStaffId === s.uid ? 'bg-white/20' : 'bg-brand-50 text-brand-600'}`}>
                        {s.displayName?.[0] || 'S'}
                     </div>
                     <div>
                        <div className="font-bold">{s.displayName || 'Staff Member'}</div>
                        <div className={`text-xs font-black uppercase tracking-widest ${selectedStaffId === s.uid ? 'text-brand-200' : 'text-slate-400'}`}>{s.role}</div>
                     </div>
                  </div>
               ))}
               {staffs.length === 0 && <p className="text-center p-8 text-slate-400 font-bold text-sm">No staff members found.</p>}
             </div>
          </div>
          
          <div className="lg:col-span-8">
             {selectedStaffId ? (
                <div className="bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700/50 flex flex-col h-[650px] shadow-sm overflow-hidden">
                   <div className="p-8 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-wrap bg-brand-600 rounded-2xl flex items-center justify-center font-bold text-white shadow-lg">
                            {selectedStaff?.displayName?.[0] || 'S'}
                         </div>
                         <div>
                            <div className="font-bold text-lg dark:text-white text-black tracking-tight">{selectedStaff?.displayName}</div>
                            <div className="text-brand-600 dark:text-brand-400 text-xs font-black uppercase tracking-widest">Chat Session</div>
                         </div>
                      </div>
                      <div className="px-4 py-2 bg-green-500/10 text-green-600 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                         <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Online
                      </div>
                   </div>

                   <div className="flex-1 p-8 overflow-y-auto space-y-6 bg-slate-50/50 dark:bg-slate-900/20">
                      {messages.map((m, i) => {
                         const isMe = m.senderId === user?.uid;
                         return (
                            <div key={m.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                               <div className={`max-w-[75%] p-5 rounded-3xl ${isMe ? 'bg-brand-600 text-white rounded-br-sm' : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-bl-sm shadow-sm'}`}>
                                  <div className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isMe ? 'text-brand-200' : 'text-slate-400'}`}>{m.senderName}</div>
                                  <div className="text-sm font-medium leading-relaxed font-sans">{m.text}</div>
                               </div>
                            </div>
                         );
                      })}
                      {messages.length === 0 && (
                         <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50 space-y-4">
                            <MessageCircle className="w-16 h-16" />
                            <p className="font-bold uppercase tracking-widest text-xs">No messages yet. Send a message to start the conversation.</p>
                         </div>
                      )}
                   </div>

                   <div className="p-6 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700">
                      <form onSubmit={sendMessage} className="flex gap-4 items-end">
                         <div className="flex-1">
                            <input
                              type="text"
                              value={chatMessage}
                              onChange={e => setChatMessage(e.target.value)}
                              placeholder="Type your message securely..."
                              className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-semibold transition-all shadow-inner"
                            />
                         </div>
                         <button disabled={!chatMessage.trim()} type="submit" className="p-5 bg-brand-600 hover:bg-brand-500 text-white rounded-2xl transition-all shadow-lg shadow-brand-500/30 disabled:opacity-50 disabled:cursor-not-allowed">
                            <Send className="w-5 h-5" />
                         </button>
                      </form>
                   </div>
                </div>
             ) : (
                <div className="h-full min-h-[500px] border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem] flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 p-12">
                   <MessageCircle className="w-24 h-24 mb-6 opacity-20" />
                   <p className="font-bold text-xl uppercase tracking-widest text-center text-slate-400">Select a staff member<br/>to open communication portal</p>
                </div>
             )}
          </div>
       </div>
    </div>
  );
}
