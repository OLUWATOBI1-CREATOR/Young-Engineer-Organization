import React, { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Book, Target, Award, Clock, FileText, ChevronRight, Bell, Calendar, Headphones, Send, X, Camera, User, ExternalLink, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, getDocs, addDoc, serverTimestamp, orderBy, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { deleteUser } from 'firebase/auth';
import { Link } from 'react-router-dom';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';

export default function Dashboard() {
  const { profile, user, updateProfile } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const [activeTab, setActiveTab] = useState('Overview');
  const [enrolled, setEnrolled] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [projectRequests, setProjectRequests] = useState<any[]>([]);
  const [recentUpdates, setRecentUpdates] = useState<any[]>([]);
  const [generalClass, setGeneralClass] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    displayName: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    photoURL: ''
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (isEditModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isEditModalOpen]);

  useEffect(() => {
    if (profile) {
      setEditFormData({
        displayName: profile.displayName || '',
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        phoneNumber: profile.phoneNumber || '',
        photoURL: profile.photoURL || ''
      });
    }
  }, [profile]);

  // 1. Listen for Applications (Enrolled Courses) in real-time
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const q = query(
      collection(db, 'applications'),
      where('userId', '==', user.uid)
    );
    const unsubscribe = onSnapshot(q, (snap) => {
      const apps = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const formattedEnrolled = apps.map((app: any) => ({
        title: app.courseId || 'Enrolled Course',
        progress: app.status === 'approved' ? 5 : 0,
        instructor: 'TBD',
        nextSession: 'TBD',
        status: app.status
      }));
      setEnrolled(formattedEnrolled);
      setLoading(false);
    }, (err) => {
      console.error("Error subscribing to applications:", err);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  // 2. Listen for Notifications in real-time
  useEffect(() => {
    if (!user) return;
    const userRole = profile?.role || 'student';
    const notifQ = query(
      collection(db, 'notifications'),
      where('userId', 'in', [user.uid, 'all'])
    );
    const unsubscribe = onSnapshot(notifQ, (snap) => {
      const userCourseIds = enrolled.map(e => e.title);
      const notifs = snap.docs
        .map(d => ({ id: d.id, ...d.data() } as any))
        .filter(n => {
          const roleMatch = n.targetRole === 'all' || n.targetRole === userRole;
          if (!roleMatch) return false;

          // Course specific filtering for students
          if (userRole === 'student' && n.targetCourse && n.targetCourse !== 'all') {
            return userCourseIds.includes(n.targetCourse);
          }

          return true;
        })
        .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setNotifications(notifs);
    }, (err) => {
      console.error("Error subscribing to notifications:", err);
    });
    return () => unsubscribe();
  }, [user, profile, enrolled]);

  // 3. Listen for Announcements in real-time
  useEffect(() => {
    const annQ = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(annQ, (snap) => {
      setAnnouncements(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'announcements');
    });
    return () => unsubscribe();
  }, []);

  // 4. Listen for Results in real-time
  useEffect(() => {
    if (!user || !profile) return;
    const userRole = profile?.role || 'student';
    if (userRole !== 'student') return;

    const resQ = query(collection(db, 'results'), where('studentId', '==', user.uid));
    const unsubscribe = onSnapshot(resQ, (snap) => {
      const sortedRes = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .sort((a: any, b: any) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setResults(sortedRes);
    }, (err) => {
      console.error("Error subscribing to results:", err);
    });
    return () => unsubscribe();
  }, [user, profile]);

  // 5. Listen for Certificates in real-time
  useEffect(() => {
    if (!user || !profile) return;
    const userRole = profile?.role || 'student';
    if (userRole !== 'student') return;

    const certsQ = query(
      collection(db, 'certificates'), 
      where('userId', '==', user.uid)
    );
    const unsubscribe = onSnapshot(certsQ, (snap) => {
      let userCerts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      
      if (userCerts.length === 0 && user.email) {
        const certsEmailQ = query(
          collection(db, 'certificates'),
          where('studentEmail', '==', user.email)
        );
        getDocs(certsEmailQ).then(emailSnap => {
          if (emailSnap.docs.length > 0) {
            setCertificates(emailSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          } else {
            setCertificates([]);
          }
        });
      } else {
        setCertificates(userCerts);
      }
    }, (err) => {
      console.error("Error subscribing to certificates:", err);
    });
    return () => unsubscribe();
  }, [user, profile]);

  // 6. Listen for Project Requests in real-time
  useEffect(() => {
    if (!user) return;
    const projectsQ = query(
      collection(db, 'project_requests'),
      where('userId', '==', user.uid)
    );
    const unsubscribe = onSnapshot(projectsQ, (snap) => {
      setProjectRequests(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error("Error subscribing to project requests:", err);
    });
    return () => unsubscribe();
  }, [user]);

  // 7. Listen for Recent Updates in real-time
  useEffect(() => {
    const qUpdates = query(collection(db, 'recent_updates'), orderBy('createdAt', 'desc'));
    const unsubscribeUpdates = onSnapshot(qUpdates, (snap) => {
      setRecentUpdates(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => {
      console.warn("Could not fetch recent updates:", err);
    });

    return () => {
      unsubscribeUpdates();
    };
  }, []);

  // 8. Listen for General Student Virtual Class state in real-time
  useEffect(() => {
    const docRef = doc(db, 'live_classes', 'student_general_class');
    const unsub = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        setGeneralClass(snap.data());
      } else {
        setGeneralClass(null);
      }
    }, (err) => {
      console.warn("Could not retrieve general classroom link:", err);
    });
    return () => unsub();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setSaveSuccess(false);
    try {
      await updateProfile(editFormData);
      setSaveSuccess(true);
      setTimeout(() => {
        setIsEditModalOpen(false);
        setSaveSuccess(false);
      }, 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user || !auth.currentUser) return;
    if (!window.confirm("WARNING: Are you sure you want to PERMANENTLY delete your account? This action cannot be undone.")) return;
    
    setIsDeleting(true);
    try {
      // First log the deletion in the database and delete the user document
      await setDoc(doc(db, 'deleted_users', user.uid), { deletedAt: serverTimestamp() });
      await deleteDoc(doc(db, 'users', user.uid));
      
      // Then delete from Firebase Auth
      await deleteUser(auth.currentUser);
      
      // User is automatically logged out by Firebase when auth gets deleted,
      // the redirect to home usually handles itself via AuthContext.
    } catch (error) {
      console.error("Error deleting account:", error);
      alert("Failed to delete account. You may need to log out and log back in to verify your identity before deleting your account.");
    } finally {
      setIsDeleting(false);
    }
  };

  const stats = [
    { label: 'Completed Courses', value: 0, icon: Award, color: 'text-green-600' },
    { label: 'Pending Applications', value: enrolled.filter(e => e.status === 'pending').length, icon: FileText, color: 'text-brand-600' },
    { label: 'Learning Hours', value: '0h', icon: Clock, color: 'text-blue-600' },
    { label: 'Current Progress', value: '0%', icon: Target, color: 'text-purple-600' },
  ];

  return (
    <div className="py-12 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors text-black dark:text-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div className="flex items-center gap-6">
              <div className="relative cursor-pointer group" onClick={() => setIsEditModalOpen(true)}>
                <img 
                  src={profile?.photoURL || 'https://picsum.photos/seed/user1/200/200'} 
                  alt={profile?.displayName} 
                  className="w-20 h-20 rounded-3xl object-cover border-4 border-white dark:border-slate-800 shadow-lg group-hover:scale-105 transition-transform"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-4 border-slate-50 dark:border-slate-900 rounded-full" />
                <div className="absolute inset-0 bg-black/20 rounded-3xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Camera className="w-6 h-6 text-white" />
                </div>
             </div>
             <div>
                <h1 className="text-3xl font-bold font-display tracking-tight text-black dark:text-white">Welcome, {profile?.displayName}</h1>
                <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
                  <p className="text-slate-950 dark:text-slate-300 font-bold italic mr-1">
                    {profile?.role === 'admin' ? 'Young Engineers Organization Admin' : profile?.role === 'staff' ? 'Young Engineers Organization Staff' : 'Young Engineers Organization Student'}
                  </p>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-350 border border-slate-200 dark:border-slate-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                    {currentTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} • {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })} UTC
                  </span>
                </div>
             </div>
          </div>
          <div className="flex gap-4">
             <button 
               onClick={() => setIsEditModalOpen(true)}
               className="p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl text-slate-800 dark:text-slate-200 hover:text-brand-600 transition-colors relative"
               title="Edit Profile Settings"
             >
                <Bell className="w-6 h-6 text-brand-500" />
                <div className="absolute top-3 right-3 w-2 h-2 bg-brand-500 rounded-full animate-ping" />
             </button>
             <button 
              onClick={() => setIsEditModalOpen(true)}
              className="btn-primary py-3 px-6 text-sm"
             >
                Edit Profile
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Main Dashboard Area */}
          <div className="lg:col-span-3 space-y-12">
            
            {/* Quick Stats */}
            {profile?.role === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map(s => (
                  <div key={s.label} className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2.5rem] shadow-sm">
                    <div className={`${s.color} mb-6`}><s.icon className="w-8 h-8" /></div>
                    <div className="text-3xl font-bold mb-2 text-black dark:text-white">{s.value}</div>
                    <div className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-slate-300">{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Courses Progress */}
            {profile?.role === 'student' && (
              <div>
                <div className="flex justify-between items-end mb-8">
                  <h2 className="text-2xl font-bold text-black dark:text-white">Enrolled Programs</h2>
                  <button className="text-brand-600 font-bold text-sm">View All</button>
                </div>
                <div className="space-y-6">
                  {enrolled.length > 0 ? (
                    enrolled.map(course => (
                      <div key={course.title} className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2.5rem] shadow-sm group hover:border-brand-100 transition-all">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-8">
                            <div>
                              <h3 className="text-xl font-bold mb-2 tracking-tight text-black dark:text-white">{course.title}</h3>
                              <p className="text-slate-800 dark:text-slate-200 text-sm font-bold italic">Instructor: {course.instructor}</p>
                            </div>
                            <div className="flex items-center gap-4 text-sm font-black text-slate-900 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/50 px-6 py-3 rounded-2xl">
                              <Calendar className="w-4 h-4 text-brand-600" />
                              {course.nextSession}
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-900 dark:text-slate-300">
                              <span>Course Progress</span>
                              <span className="text-brand-600">{course.progress}%</span>
                            </div>
                            <div className="h-3 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                              <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${course.progress}%` }}
                                  transition={{ duration: 1, delay: 0.5 }}
                                  className="h-full bg-brand-600 rounded-full shadow-[0_0_10px_rgba(37,99,235,0.3)]" 
                              />
                            </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2.5rem] shadow-sm text-center">
                      <p className="text-slate-500 dark:text-slate-400 font-medium mb-4">You have not enrolled in any programs yet.</p>
                      <p className="text-brand-600 font-bold text-sm">Apply for a program to see your progress here.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* General Virtual Classroom & Peer Lounge Section */}
            {profile?.role === 'student' && (
              <div className="space-y-6">
                <div className="flex justify-between items-end px-4">
                  <h2 className="text-2xl font-bold text-black dark:text-white flex items-center gap-2">
                    <Camera className="w-6 h-6 text-brand-600" />
                    General Virtual Campus Room
                  </h2>
                  <div className="text-xs font-black text-slate-500 uppercase tracking-widest">Global Link</div>
                </div>

                <div className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[3rem] shadow-sm relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-8">
                  <div className="space-y-3 flex-1 relative z-10 text-left">
                    <div className="flex items-center gap-3">
                      <span className="flex h-3 w-3 relative">
                        {generalClass?.isLive ? (
                          <>
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                          </>
                        ) : (
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-slate-300"></span>
                        )}
                      </span>
                      <span className={`text-xs uppercase font-black tracking-widest ${generalClass?.isLive ? 'text-green-500' : 'text-slate-400'}`}>
                        {generalClass?.isLive ? '● Live Classroom Online' : 'Classroom Offline'}
                      </span>
                    </div>

                    {generalClass?.isLive ? (
                      <div>
                        <h3 className="text-xl font-bold text-black dark:text-white mb-2">{generalClass.topic}</h3>
                        <p className="text-slate-600 dark:text-slate-300 text-xs font-semibold leading-relaxed max-w-xl">{generalClass.description || 'Welcome to the Young Engineers Organization Virtual Classroom!'}</p>
                      </div>
                    ) : (
                      <div>
                        <h3 className="text-xl font-bold text-black dark:text-white mb-2">Standard Virtual Student Lounge</h3>
                        <p className="text-slate-600 dark:text-slate-300 text-xs font-semibold leading-relaxed max-w-xl">
                          No active formal class is currently scheduled, but you can always enter the Young Engineers Organization study lounge to collaborate with other students!
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 gap-3 relative z-10">
                    {generalClass?.isLive ? (
                      <a 
                        href={generalClass.meetingLink} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white rounded-2xl text-xs font-bold tracking-widest uppercase transition-all shadow-lg shadow-green-500/20 inline-flex items-center gap-2"
                      >
                        🚀 Join Live Class <ExternalLink className="w-4 h-4 text-white" />
                      </a>
                    ) : (
                      <a 
                        href="https://meet.google.com/new" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="px-6 py-4 bg-slate-100 dark:bg-slate-900/50 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-700/50 dark:hover:text-white border border-slate-200 dark:border-slate-700/50 text-slate-700 dark:text-slate-300 rounded-2xl text-xs font-bold tracking-widest uppercase transition-all inline-flex items-center gap-2"
                      >
                        👥 Student Lounge Meet <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Learning Hub Section */}
            {profile?.role === 'student' && (
              <LearningHub enrolled={enrolled} />
            )}

            {/* Project Tracking Section */}
            {profile?.role === 'student' && projectRequests.length > 0 && (
              <div className="space-y-8">
                <div className="flex justify-between items-end px-4">
                  <h2 className="text-2xl font-bold text-black dark:text-white flex items-center gap-3">
                    <FileText className="w-6 h-6 text-brand-600" />
                    Project Tracking Portal
                  </h2>
                  <Link to="/project-request" className="text-brand-600 font-bold text-sm hover:underline">New Request</Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {projectRequests.map((project: any) => (
                    <div key={project.id} className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[3rem] shadow-sm relative overflow-hidden group">
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-6">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            project.status === 'completed' ? 'bg-green-50 dark:bg-green-900/20 text-green-600' : 
                            project.status === 'in-progress' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600' :
                            'bg-yellow-50 dark:bg-yellow-900/10 text-yellow-600'
                          }`}>
                            {project.status || 'Pending'}
                          </span>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Tracking ID: {project.trackingId}</div>
                        </div>
                        <h3 className="text-xl font-black mb-2 text-black dark:text-white uppercase tracking-tight">{project.serviceType}</h3>
                        <p className="text-slate-600 dark:text-slate-300 text-sm font-medium leading-relaxed italic line-clamp-2 mb-6">"{project.description}"</p>
                        
                        <div className="pt-6 border-t border-slate-50 dark:border-slate-700/50 flex flex-wrap gap-4">
                           <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900 rounded-xl">
                              <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Contractor</label>
                              <div className="text-[10px] font-bold text-black dark:text-white">{project.name}</div>
                           </div>
                           <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900 rounded-xl">
                              <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Category</label>
                              <div className="text-[10px] font-bold text-black dark:text-white uppercase tracking-tighter">{project.serviceType}</div>
                           </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Consultation Request */}
            {profile?.role === 'student' && (
              <div className="bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700/50 p-12 shadow-sm">
                <div className="flex flex-col md:flex-row gap-12">
                    <div className="md:w-1/3">
                      <Headphones className="w-12 h-12 text-brand-600 mb-6" />
                      <h3 className="text-2xl font-bold mb-4 tracking-tight text-black dark:text-white">Need Support?</h3>
                      <p className="text-black dark:text-slate-300 font-semibold leading-relaxed">
                          Request a 1-on-1 session with our staff for technical guidance or project feedback.
                      </p>
                    </div>
                    <div className="flex-grow">
                      <ConsultationForm />
                    </div>
                </div>
              </div>
            )}

            {/* Recent Updates Board */}
            {(recentUpdates.length > 0 || profile?.role === 'admin') && (
              <div className="space-y-6">
                <div className="flex items-center justify-between px-4">
                  <h2 className="text-2xl font-bold italic text-black dark:text-white flex items-center gap-3">
                    <Bell className="w-6 h-6 text-brand-600 animate-bounce" />
                    Recent Updates Board
                  </h2>
                  {profile?.role === 'admin' && (
                    <Link to="/admin/updates" className="flex items-center gap-2 px-4 py-2 bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-xl text-xs font-bold hover:bg-brand-100 transition-colors">
                      <Plus className="w-3 h-3" /> Manage Updates
                    </Link>
                  )}
                </div>

                {recentUpdates.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {recentUpdates.map((update: any) => (
                      <motion.div
                        key={update.id}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2.5rem] shadow-sm relative overflow-hidden flex flex-col justify-between hover:border-brand-200 dark:hover:border-brand-800 transition-all hover:shadow-md"
                      >
                        <div className="relative z-10">
                          <span className="text-[10px] font-black uppercase text-brand-600 dark:text-brand-450 tracking-widest block mb-4">🔔 System Update</span>
                          <p className="text-slate-800 dark:text-slate-200 text-sm font-bold leading-relaxed">{update.title}</p>
                        </div>
                        <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-700/50 flex items-center justify-between text-slate-400">
                          <span className="text-[10px] uppercase font-bold tracking-widest text-brand-600 dark:text-brand-450">{update.date}</span>
                          {update.createdAt && (
                            <span className="text-[9px] font-mono">
                              {update.createdAt.toDate ? update.createdAt.toDate().toLocaleDateString() : new Date(update.createdAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-[2.5rem] text-center">
                    <p className="text-slate-400 font-medium text-sm italic">No recent updates have been published yet.</p>
                  </div>
                )}
              </div>
            )}

            {/* Global Announcements */}
            {(announcements.length > 0 || profile?.role === 'admin') && (
              <div className="space-y-6">
                <div className="flex items-center justify-between px-4">
                  <h2 className="text-2xl font-bold italic text-black dark:text-white flex items-center gap-3">
                    <Bell className="w-6 h-6 text-brand-600" />
                    Global Announcements
                  </h2>
                  {profile?.role === 'admin' && (
                    <Link to="/admin/announcements" className="flex items-center gap-2 px-4 py-2 bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-xl text-xs font-bold hover:bg-brand-100 transition-colors">
                      <Plus className="w-3 h-3" /> Manage
                    </Link>
                  )}
                </div>
                
                {announcements.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {announcements.map((ann: any) => (
                      <motion.div 
                        key={ann.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-8 rounded-[2.5rem] border shadow-sm relative overflow-hidden group ${
                          ann.priority === 'urgent' ? 'bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-900/30' : 
                          ann.priority === 'high' ? 'bg-orange-50 border-orange-200 dark:bg-orange-900/10 dark:border-orange-900/30' :
                          'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700/50'
                        }`}
                      >
                        <div className="relative z-10">
                          <div className="flex justify-between items-start mb-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                              ann.priority === 'urgent' ? 'bg-red-600 text-white' :
                              ann.priority === 'high' ? 'bg-orange-500 text-white' :
                              ann.priority === 'medium' ? 'bg-brand-600 text-white' :
                              'bg-slate-400 text-white'
                            }`}>{ann.priority}</span>
                            <span className="text-[10px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">{ann.createdAt?.toDate?.().toLocaleDateString() || 'Just now'}</span>
                          </div>
                          <h3 className="text-xl font-bold mb-2 text-black dark:text-white">{ann.title}</h3>
                          <p className="text-slate-800 dark:text-slate-300 text-sm font-semibold leading-relaxed whitespace-pre-wrap">{ann.message}</p>
                          <div className="mt-6 flex items-center gap-2">
                             <div className="w-6 h-6 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-[8px] uppercase">{ann.authorName?.charAt(0)}</div>
                             <span className="text-[10px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Post By {ann.authorName}</span>
                          </div>
                        </div>
                        {ann.priority === 'urgent' && (
                          <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/5 rounded-full -mr-16 -mt-16 blur-3xl animate-pulse" />
                        )}
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-[2.5rem] text-center">
                    <p className="text-slate-400 font-medium text-sm italic">No global announcements yet. Click 'Manage' to post one.</p>
                  </div>
                )}
              </div>
            )}
            
            {/* Notifications panel */}
            <div className="p-10 bg-brand-900 rounded-[3rem] text-white">
               <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold uppercase tracking-tight">Notifications</h2>
                  <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-all"><Bell className="w-5 h-5" /></button>
               </div>
               <div className="space-y-4">
                  {notifications.length > 0 ? notifications.map((n: any) => (
                    <div key={n.id} className="p-6 bg-white/10 border border-white/20 rounded-2xl hover:bg-white/20 transition-all">
                       <h3 className="font-black text-sm mb-1">{n.title}</h3>
                       <p className="text-white/90 text-xs font-medium">{n.message}</p>
                    </div>
                  )) : (
                    <div className="text-center py-4 bg-white/5 border border-white/10 rounded-2xl">
                      <p className="text-white/80 text-sm font-black italic">No notifications yet.</p>
                    </div>
                  )}
               </div>
            </div>
          </div>

          {/* Sidebar / Profile Card */}
          <div className="lg:col-span-1 space-y-8">
            
            {profile?.role === 'student' && (
               <div className="p-8 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-[2.5rem] shadow-sm">
                  <h3 className="text-lg font-bold mb-8 italic text-center text-black dark:text-white">My Results</h3>
                  <div className="space-y-4">
                     {results.length > 0 ? results.map((r: any) => {
                       const getPerformanceInfo = (g: string) => {
                         switch(g) {
                            case 'A+': return { level: 'Outstanding', meaning: 'Exceptional performance and leadership' };
                            case 'A': return { level: 'Excellent', meaning: 'Highly professional and competent' };
                            case 'B+': return { level: 'Very Good', meaning: 'Strong performance with consistency' };
                            case 'B': return { level: 'Good', meaning: 'Satisfactory and reliable performance' };
                            case 'C+': return { level: 'Above Average', meaning: 'Acceptable but requires improvement' };
                            case 'C': return { level: 'Average', meaning: 'Minimum acceptable organizational standard' };
                            case 'D': return { level: 'Weak', meaning: 'Unsatisfactory performance' };
                            case 'F': return { level: 'Fail', meaning: 'Serious lack of compliance or competence' };
                            default: return { level: 'Evaluated', meaning: '' };
                         }
                       };
                       const perf = getPerformanceInfo(r.grade);
                       const perfLevel = r.performanceLevel || perf.level;
                       const officialMeaning = r.officialMeaning || perf.meaning;
                       return (
                       <div key={r.id} className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 transition-all shadow-sm space-y-2">
                          <div className="text-xs font-black text-slate-900 dark:text-slate-100 tracking-tight leading-snug">{r.courseId}</div>
                          <div className="flex items-center gap-2">
                             <span className="text-brand-700 dark:text-brand-400 font-black bg-brand-50 dark:bg-brand-900/30 px-2 py-1 rounded-md text-xs">{r.grade}</span>
                             <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{perfLevel}</span>
                          </div>
                          {officialMeaning && (
                             <p className="text-[10px] text-slate-600 dark:text-slate-450 font-medium">
                                <span className="font-bold text-slate-800 dark:text-slate-200">Official Meaning:</span> {officialMeaning}
                             </p>
                          )}
                       </div>
                     )}) : (
                       <div className="text-center py-6 text-slate-950 dark:text-slate-200 font-black text-sm italic">
                         No results posted yet
                       </div>
                     )}
                  </div>
               </div>
            )}
            
            {profile?.role === 'student' && (
              <div className="p-10 bg-brand-50 dark:bg-brand-900/10 border border-brand-100 dark:border-brand-900/30 rounded-[2.5em] text-center">
                <Award className="w-12 h-12 text-brand-600 dark:text-brand-400 mx-auto mb-6" />
                <h3 className="text-xl font-bold mb-4 tracking-tight text-black dark:text-white">Certification</h3>
                <p className="text-slate-700 dark:text-slate-300 text-sm mb-6 leading-relaxed font-bold italic">
                  You have earned {certificates.length} professional certificate(s). Keep up the great work!
                </p>
                {certificates.length > 0 ? (
                  <div className="space-y-3 mb-6 space-y-4 text-left">
                     {certificates.map(cert => (
                       <div key={cert.id} className="p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-brand-100 dark:border-brand-800">
                          <p className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">{cert.courseName}</p>
                          <p className="text-[10px] text-slate-500 font-mono mb-3">{cert.credentialId}</p>
                          <div className="flex gap-2">
                            <Link to={`/certificate/${cert.id}`} className="flex-1 text-center py-2 bg-brand-600 text-white font-bold rounded-xl text-xs hover:bg-brand-700 transition-colors">
                              View
                            </Link>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/certificate/${cert.id}`);
                                alert('Link copied to clipboard!');
                              }}
                              className="px-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-brand-600 rounded-xl transition-colors"
                              title="Copy Certificate Link"
                            >
                               <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>
                       </div>
                     ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setIsEditModalOpen(false)}
               className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative bg-white dark:bg-slate-800 w-full max-w-xl rounded-[3rem] p-10 shadow-2xl border border-white/20"
             >
                <div className="flex justify-between items-center mb-8">
                   <h2 className="text-2xl font-bold flex items-center gap-3">
                     <User className="w-6 h-6 text-brand-600" />
                     Edit Profile
                   </h2>
                   <button 
                    onClick={() => setIsEditModalOpen(false)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                   >
                     <X className="w-6 h-6" />
                   </button>
                </div>

                <form onSubmit={handleUpdateProfile} className="space-y-6">
                   <div className="flex flex-col items-center mb-8">
                      <div className="relative group">
                         <img 
                          src={editFormData.photoURL || 'https://picsum.photos/seed/user1/200/200'} 
                          alt="Avatar Preview" 
                          className="w-32 h-32 rounded-[2.5rem] object-cover border-4 border-slate-50 dark:border-slate-700 shadow-md transition-transform group-hover:scale-[1.02]"
                         />
                         <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <Camera className="w-8 h-8 text-white" />
                         </div>
                      </div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4">Profile Picture URL</p>
                      <input 
                        type="url" 
                        value={editFormData.photoURL}
                        onChange={e => setEditFormData({...editFormData, photoURL: e.target.value})}
                        className="w-full mt-2 text-xs py-2 px-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-center text-black dark:text-white"
                        placeholder="https://example.com/photo.jpg"
                      />
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-100">First Name</label>
                         <input 
                          type="text" 
                          value={editFormData.firstName}
                          onChange={e => setEditFormData({...editFormData, firstName: e.target.value})}
                          className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white"
                         />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-100">Last Name</label>
                         <input 
                          type="text" 
                          value={editFormData.lastName}
                          onChange={e => setEditFormData({...editFormData, lastName: e.target.value})}
                          className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white"
                         />
                      </div>
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-100">Display Name</label>
                      <input 
                        required
                        type="text" 
                        value={editFormData.displayName}
                        onChange={e => setEditFormData({...editFormData, displayName: e.target.value})}
                        className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white"
                      />
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-100">Phone Number</label>
                      <input 
                        type="tel" 
                        value={editFormData.phoneNumber}
                        onChange={e => setEditFormData({...editFormData, phoneNumber: e.target.value})}
                        className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white"
                        placeholder="+234 800 000 0000"
                      />
                   </div>

                   <button 
                    disabled={isUpdating}
                    className={`w-full py-5 rounded-3xl text-sm font-bold tracking-widest uppercase transition-all shadow-xl ${
                      saveSuccess ? 'bg-green-500 text-white shadow-green-500/20' : 'btn-primary shadow-brand-500/20'
                    } hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50`}
                   >
                     {isUpdating ? 'Updating...' : saveSuccess ? 'Profile Updated!' : 'Save Profile Changes'}
                   </button>

                   <div className="pt-6 mt-6 mt-8 border-t border-slate-100 dark:border-slate-800">
                     <button
                       type="button"
                       onClick={handleDeleteAccount}
                       disabled={isDeleting}
                       className="w-full py-4 rounded-2xl text-sm font-bold tracking-widest uppercase text-red-500 bg-red-50 hover:bg-red-100 dark:bg-red-900/10 dark:hover:bg-red-900/20 transition-all disabled:opacity-50 cursor-pointer"
                     >
                       {isDeleting ? 'Deleting...' : 'Delete Account'}
                     </button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LearningHub({ enrolled }: { enrolled: any[] }) {
  const { user } = useAuth();
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [courseIdState, setCourseIdState] = useState<string | null>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [readerModule, setReaderModule] = useState<any | null>(null);

  // Live Class States
  const [liveSession, setLiveSession] = useState<any>(null);
  const [liveMessages, setLiveMessages] = useState<any[]>([]);
  const [liveChatMsg, setLiveChatMsg] = useState('');

  useEffect(() => {
    if (!selectedCourse) {
      setModules([]);
      setCourseIdState(null);
      return;
    }
    setLoading(true);

    let unsubscribeModules: () => void = () => {};

    // Find the course ID by title first
    const courseQuery = query(collection(db, 'courses'), where('title', '==', selectedCourse));
    getDocs(courseQuery).then((courseSnap) => {
      let realCourseId = selectedCourse;
      if (!courseSnap.empty) {
        realCourseId = courseSnap.docs[0].id;
      }
      setCourseIdState(realCourseId);

      const q = query(collection(db, 'course_modules'), where('courseId', '==', realCourseId));
      unsubscribeModules = onSnapshot(q, (snapshot) => {
        let fetchedDocs: any[] = [];
        if (snapshot.empty && realCourseId !== selectedCourse) {
          // Fallback to title
          const qFallback = query(collection(db, 'course_modules'), where('courseId', '==', selectedCourse));
          getDocs(qFallback).then((snapFallback) => {
            fetchedDocs = snapFallback.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            fetchedDocs.sort((a, b) => {
              const orderA = typeof a.order === 'number' ? a.order : parseInt(a.order) || 0;
              const orderB = typeof b.order === 'number' ? b.order : parseInt(b.order) || 0;
              if (orderA !== orderB) return orderA - orderB;
              return (a.title || '').localeCompare(b.title || '');
            });
            setModules(fetchedDocs);
            setLoading(false);
          });
        } else {
          fetchedDocs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          fetchedDocs.sort((a, b) => {
            const orderA = typeof a.order === 'number' ? a.order : parseInt(a.order) || 0;
            const orderB = typeof b.order === 'number' ? b.order : parseInt(b.order) || 0;
            if (orderA !== orderB) return orderA - orderB;
            return (a.title || '').localeCompare(b.title || '');
          });
          setModules(fetchedDocs);
          setLoading(false);
        }
      }, (err) => {
        console.error("Error listening to modules:", err);
        setLoading(false);
      });
    }).catch((err) => {
      console.error("Error finding course document:", err);
      setLoading(false);
    });

    return () => {
      unsubscribeModules();
    };
  }, [selectedCourse]);

  // Synchronize dynamic live class updates
  useEffect(() => {
    if (!courseIdState) {
      setLiveSession(null);
      return;
    }
    const docRef = doc(db, 'live_classes', courseIdState);
    const unsub = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        setLiveSession(snap.data());
      } else {
        setLiveSession(null);
      }
    }, (err) => {
      console.warn("Could not retrieve live session details:", err);
    });
    return () => unsub();
  }, [courseIdState]);

  // Synchronize class messages
  useEffect(() => {
    if (!courseIdState) {
      setLiveMessages([]);
      return;
    }
    const q = query(collection(db, 'live_classes', courseIdState, 'messages'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      setLiveMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [courseIdState]);

  const handleSendLiveMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveChatMsg.trim() || !courseIdState || !user) return;
    await addDoc(collection(db, 'live_classes', courseIdState, 'messages'), {
      text: liveChatMsg,
      senderId: user.uid,
      senderName: user.displayName || 'Student',
      createdAt: serverTimestamp()
    });
    setLiveChatMsg('');
  };

  const approvedCourses = enrolled.filter(e => e.status === 'approved');

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-end mb-4">
          <h2 className="text-2xl font-bold italic uppercase tracking-tight">Learning Hub</h2>
          <div className="text-xs font-bold text-brand-600 bg-brand-50 px-4 py-2 rounded-full uppercase tracking-widest">{approvedCourses.length} Active Courses</div>
       </div>

       {approvedCourses.length > 0 ? (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Course Selector */}
            <div className="lg:col-span-1 space-y-4">
               {approvedCourses.map(course => (
                 <div key={course.title} onClick={() => setSelectedCourse(course.title)} className={`p-6 rounded-[2rem] border transition-all cursor-pointer ${
                   selectedCourse === course.title ? 'bg-brand-900 text-white shadow-xl translate-x-2' : 'bg-white dark:bg-slate-800 text-black dark:text-white border-slate-100 dark:border-slate-700/50 hover:border-brand-200'
                 }`}>
                    <div className="flex justify-between items-center mb-2">
                       <h4 className="font-bold">{course.title}</h4>
                       <ChevronRight className={`w-4 h-4 transition-transform ${selectedCourse === course.title ? 'rotate-90' : ''}`} />
                    </div>
                    <div className="text-[10px] font-bold opacity-60 uppercase tracking-widest">{course.level || 'Intermediate'} Curriculum</div>
                 </div>
               ))}
            </div>

            {/* Content Area */}
            <div className="lg:col-span-2">
               {selectedCourse ? (
                 <div className="bg-white dark:bg-slate-800 rounded-[3rem] border border-slate-100 dark:border-slate-700/50 p-8 shadow-sm min-h-[400px]">
                     {/* Live Training Class Section */}
                     {liveSession?.isLive && (
                        <div className="mb-8 bg-gradient-to-br from-brand-900 via-indigo-950 to-slate-900 text-white rounded-[2rem] p-6 border border-brand-500/30 relative overflow-hidden shadow-xl animate-fade-in text-left">
                           <div className="relative z-10 space-y-4">
                              <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-2">
                                    <span className="flex h-2.5 w-2.5 relative">
                                       <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                       <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                                    </span>
                                    <span className="text-[10px] uppercase font-black tracking-widest text-green-400">Live Training Class Active!</span>
                                 </div>
                                 <span className="text-[9px] uppercase font-black tracking-[0.2em] bg-white/10 px-2.5 py-0.5 rounded-full text-brand-300">Training Room</span>
                              </div>

                              <div>
                                 <h4 className="text-lg font-bold mb-1 text-white">{liveSession.topic}</h4>
                                 <p className="text-xs text-slate-300 font-medium leading-relaxed">Your instructor has launched an interactive training module. Click below to participate.</p>
                              </div>

                              <div className="flex flex-wrap gap-3">
                                 <a 
                                   href={liveSession.meetingLink} 
                                   target="_blank" 
                                   rel="noopener noreferrer" 
                                   className="px-6 py-2.5 bg-green-500 hover:bg-green-600 rounded-xl text-white text-xs font-bold tracking-widest uppercase transition-all shadow-lg shadow-green-500/20 inline-flex items-center gap-2"
                                 >
                                    🚀 Join Class (Google Meet) <ExternalLink className="w-3.5 h-3.5 text-white" />
                                 </a>
                              </div>

                              {liveSession.liveNotes && (
                                 <div className="p-4 bg-black/40 border border-white/10 rounded-xl space-y-1.5 text-left">
                                    <h5 className="text-[10px] font-black uppercase text-brand-300 tracking-wider">✍️ Instructor Live Notes / Instructions:</h5>
                                    <pre className="text-xs font-mono text-emerald-400 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto text-left">{liveSession.liveNotes}</pre>
                                 </div>
                              )}

                              {/* Interactive Live Chat */}
                              <div className="border-t border-white/10 pt-4 space-y-3">
                                 <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Live Classroom Chat</h5>
                                 <div className="bg-black/30 border border-white/10 rounded-xl p-3 h-32 overflow-y-auto space-y-2 text-left">
                                    {liveMessages.map(msg => (
                                       <div key={msg.id} className="text-[11px] text-slate-100 flex items-start gap-1.5 font-sans leading-relaxed">
                                          <span className="font-bold text-brand-300 shrink-0">{msg.senderName}:</span>
                                          <span className="break-all">{msg.text}</span>
                                       </div>
                                    ))}
                                    {liveMessages.length === 0 && (
                                       <div className="h-full flex items-center justify-center text-[10px] text-slate-500 italic">No chat messages yet. Ask a question or say hello!</div>
                                    )}
                                 </div>
                                 <form onSubmit={handleSendLiveMessage} className="flex gap-1.5">
                                    <input 
                                      type="text" 
                                      value={liveChatMsg} 
                                      onChange={e => setLiveChatMsg(e.target.value)} 
                                      placeholder="Type query to instructor..." 
                                      className="flex-grow px-3 py-2 bg-white/5 border border-white/15 rounded-lg text-xs text-white focus:outline-none placeholder-slate-500 text-left"
                                    />
                                    <button type="submit" className="px-4 py-2 bg-brand-500 hover:bg-brand-600 rounded-lg text-white transition-colors flex items-center justify-center border-none outline-none"><Send className="w-3.5 h-3.5 text-white" /></button>
                                 </form>
                              </div>
                           </div>
                        </div>
                     )}
                    <h3 className="text-xl font-bold mb-8 flex items-center gap-3 text-black dark:text-white">
                       <Book className="w-6 h-6 text-brand-600" />
                       Lessons for {selectedCourse}
                    </h3>

                    {loading ? (
                      <div className="flex items-center justify-center py-20">
                         <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
                      </div>
                    ) : modules.length > 0 ? (
                      <div className="space-y-6">
                         {modules.map((mod, idx) => (
                           <motion.div 
                             initial={{ opacity: 0, x: 20 }} 
                             animate={{ opacity: 1, x: 0 }} 
                             transition={{ delay: idx * 0.1 }} 
                             key={mod.id} 
                             onClick={() => setReaderModule(mod)}
                             className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 hover:border-brand-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all cursor-pointer group"
                           >
                              <div className="flex items-center gap-6">
                                 <div className="w-10 h-10 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 font-bold rounded-full flex items-center justify-center shrink-0 group-hover:bg-brand-900 group-hover:text-white transition-colors">{idx + 1}</div>
                                 <div className="min-w-0 flex-grow">
                                    <h4 className="font-bold text-slate-900 dark:text-white mb-1 truncate group-hover:text-brand-900 dark:group-hover:text-brand-300 transition-colors">{mod.title}</h4>
                                    <div className="text-xs text-slate-400 dark:text-slate-500 font-medium line-clamp-1 italic mb-2">{mod.content}</div>
                                    <span className="text-xs font-black text-brand-600 dark:text-brand-400 group-hover:underline flex items-center gap-1 cursor-pointer">
                                       Read Module &rarr;
                                    </span>
                                 </div>
                              </div>
                           </motion.div>
                         ))}

                         {/* Student Module Detailed Reader Modal */}
                         {readerModule && (
                           <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                             <div className="bg-white dark:bg-slate-950 rounded-[2rem] max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col shadow-2xl border border-slate-100 dark:border-slate-800 text-black dark:text-white">
                               
                               {/* Modal Header */}
                               <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-900/50">
                                 <div>
                                   <span className="text-[10px] font-black uppercase text-brand-600 dark:text-brand-400 tracking-wider">Lesson Course Module</span>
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
                               <div className="px-8 py-6 border-t border-slate-100 dark:border-slate-800 flex justify-end shrink-0 bg-slate-50 dark:bg-slate-900/50">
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
                    ) : (
                      <div className="text-center py-20">
                         <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6"><FileText className="text-slate-300 w-8 h-8" /></div>
                         <p className="text-slate-400 font-medium">No course materials uploaded for this program yet.</p>
                         <p className="text-[10px] uppercase font-bold text-brand-400 mt-2">Check back soon for digital updates</p>
                      </div>
                    )}
                 </div>
               ) : (
                 <div className="h-full border-4 border-dashed border-slate-100 rounded-[3rem] flex items-center justify-center text-slate-300 font-bold uppercase tracking-widest text-center p-12 min-h-[400px]">
                    Select a course to view lessons and materials
                 </div>
               )}
            </div>
         </div>
       ) : (
         <div className="bg-slate-900 rounded-[3rem] p-12 text-center text-white overflow-hidden relative group">
            <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/tech/1200/400')] opacity-10 bg-cover bg-center" />
            <div className="relative z-10 py-12">
               <Clock className="w-16 h-16 text-brand-400 mx-auto mb-8 animate-pulse" />
               <h3 className="text-3xl font-bold mb-4">No Active Enrollments</h3>
               <p className="text-white/60 max-w-md mx-auto mb-10 font-medium">
                  You need an approved application to access the digital learning hub. Once faculty approves your request, your curriculum will appear here.
               </p>
               <Link to="/courses" className="px-10 py-4 bg-white text-brand-900 rounded-2xl font-bold transition-all hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]">Explore Courses</Link>
            </div>
         </div>
       )}
    </div>
  );
}

function ConsultationForm() {
  const { user } = useAuth();
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    if (!user) return;
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'consultations'), {
        userId: user.uid,
        userName: user.displayName || user.email,
        topic,
        message,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setSuccess(true);
      setTopic('');
      setMessage('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'consultations');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 p-10 rounded-3xl text-center border border-green-100 dark:border-green-800">
         <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
         <h3 className="text-xl font-bold text-green-900 dark:text-green-100 mb-2">Request Sent!</h3>
         <p className="text-green-700 dark:text-green-300 font-medium italic">Our staff will contact you shortly.</p>
         <button onClick={() => setSuccess(false)} className="mt-6 text-sm font-bold text-green-800 dark:text-green-400 underline decoration-dotted underline-offset-4">Send Another</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
       <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-black dark:text-slate-200">Consultation Topic</label>
          <input 
            required 
            type="text" 
            value={topic} 
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g. Mechanical Design Feedback" 
            className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold text-black dark:text-white" 
          />
       </div>
       <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-black dark:text-slate-200">Detailed Message</label>
          <textarea 
            required 
            rows={4} 
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Tell us what you'd like to discuss..." 
            className="w-full px-8 py-5 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium resize-none text-black dark:text-white" 
          />
       </div>
       <button disabled={loading} className="btn-primary py-5 px-10 w-full justify-center text-base hover:scale-[1.02] active:scale-[0.98]">
         {loading ? 'Submitting...' : <><Send className="w-5 h-5 mr-3" /> Submit Request</>}
       </button>
    </form>
  );
}

function CheckCircle({ className }: { className: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  );
}
