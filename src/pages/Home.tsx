import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Code, Cpu, Globe, Users, CheckCircle, Zap, ShieldCheck, Rocket, ExternalLink, LayoutDashboard, Search, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { doc, onSnapshot, collection, query, orderBy, limit, where, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../lib/AuthContext';

export default function Home() {
  const { user, profile } = useAuth();
  const isStaff = profile?.role === 'staff' || profile?.role === 'admin';

  const [traineeCount, setTraineeCount] = useState(0);
  const [courseCount, setCourseCount] = useState(0);
  const [projectCount, setProjectCount] = useState(0);
  const [memberCount, setMemberCount] = useState(0);
  const [generalClassLive, setGeneralClassLive] = useState(false);

  const stats = [
    { label: 'Professional Trainees', value: traineeCount.toString(), grow: 'Real-time', icon: Globe, detail: 'Active Students' },
    { label: 'Specialized Courses', value: courseCount.toString(), grow: 'Live', icon: Cpu, detail: 'Training Programs' },
    { label: 'Engineering Projects', value: projectCount.toString(), grow: 'Tracked', icon: ShieldCheck, detail: 'Client Solutions' },
    { label: 'Ecosystem Members', value: memberCount.toString(), grow: 'Synced', icon: Users, detail: 'Total Members' },
  ];

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dateString = currentTime.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  const [clusters, setClusters] = useState([
    { t: 'Circuit Simulation & Power Grid', d: 'Electronics, hardware hacking and routing', p: '35%', status: 'Active' },
    { t: 'Software & Core Programming', d: 'Software engineering & systems programming', p: '35%', status: 'Active' },
    { t: '3D Design & Printing', d: 'Computer-aided design and subtractive manufacturing', p: '35%', status: 'Active' },
  ]);

  useEffect(() => {
    // 1. Courses Listener (Public reading is fully allowed under rule 'allow list: if true;')
    const qCourses = collection(db, 'courses');
    const unsubscribeCourses = onSnapshot(qCourses, (snap) => {
      setCourseCount(snap.size);
    }, (err) => {
      console.warn("Courses count read fallback:", err);
    });

    // 2. Real-time general class live status (Requires authentication 'allow read: if isVerified();')
    let unsubscribeClass = () => {};
    if (user) {
      const classDocRef = doc(db, 'live_classes', 'student_general_class');
      unsubscribeClass = onSnapshot(classDocRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setGeneralClassLive(!!data.isLive);
        } else {
          setGeneralClassLive(false);
        }
      }, (err) => {
        // Silently capture permission updates for offline or mismatched states safely
      });
    }

    // 3. Stat Sync & Dynamic Pathways Listeners
    let unsubscribeStats = () => {};
    let unsubscribeTrainees = () => {};
    let unsubscribeProjects = () => {};
    let unsubscribeMembers = () => {};
    let unsubscribePublicMetrics = () => {};

    if (isStaff) {
      // In privileged Staff mode, we fetch direct, real-time measurements and update public stats
      const qApps = collection(db, 'applications');
      unsubscribeStats = onSnapshot(qApps, (snap) => {
        const apps = snap.docs.map(doc => doc.data() as any);
        let neuralApps = 0;
        let softwareApps = 0;
        let designApps = 0;

        apps.forEach(app => {
          const cid = (app.courseId || '').toLowerCase();
          if (cid === 'circuit-sim' || cid.includes('circuit')) {
            neuralApps += 1;
          } else if (cid === '3d-design' || cid.includes('3d') || cid.includes('design')) {
            designApps += 1;
          } else {
            softwareApps += 1;
          }
        });

        const getDemandPercentage = (count: number) => {
          if (count === 0) return '35%';
          return `${Math.min(100, 35 + count * 15)}%`;
        };

        setClusters([
          { t: 'Circuit Simulation & Power Grid', d: 'Electronics, hardware hacking and routing', p: getDemandPercentage(neuralApps), status: 'Active' },
          { t: 'Software & Core Programming', d: 'Software engineering & systems programming', p: getDemandPercentage(softwareApps), status: 'Active' },
          { t: '3D Design & Printing', d: 'Computer-aided design and subtractive manufacturing', p: getDemandPercentage(designApps), status: 'Active' },
        ]);

        setDoc(doc(db, 'stats', 'public_metrics'), {
          neuralApps,
          softwareApps,
          designApps
        }, { merge: true }).catch(() => {});
      }, (error) => {
        console.warn('Could not fetch active applications for dynamic pathways sync:', error);
      });

      const qTrainees = query(collection(db, 'users'), where('role', '==', 'student'));
      unsubscribeTrainees = onSnapshot(qTrainees, (snap) => {
        const count = snap.size;
        setTraineeCount(count);
        setDoc(doc(db, 'stats', 'public_metrics'), { traineeCount: count }, { merge: true }).catch(() => {});
      }, (err) => {
        console.warn("Trainees count sync error:", err);
      });

      const qProjects = collection(db, 'project_requests');
      unsubscribeProjects = onSnapshot(qProjects, (snap) => {
        const count = snap.size;
        setProjectCount(count);
        setDoc(doc(db, 'stats', 'public_metrics'), { projectCount: count }, { merge: true }).catch(() => {});
      }, (err) => {
        console.warn("Projects count sync error:", err);
      });

      const qMembers = collection(db, 'users');
      unsubscribeMembers = onSnapshot(qMembers, (snap) => {
        const count = snap.size;
        setMemberCount(count);
        setDoc(doc(db, 'stats', 'public_metrics'), { memberCount: count }, { merge: true }).catch(() => {});
      }, (err) => {
        console.warn("Members count sync error:", err);
      });

    } else {
      // For general public visitors and students, we read from the public stats document
      const metricsDocRef = doc(db, 'stats', 'public_metrics');
      unsubscribePublicMetrics = onSnapshot(metricsDocRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setTraineeCount(data.traineeCount ?? 120);
          setProjectCount(data.projectCount ?? 45);
          setMemberCount(data.memberCount ?? 180);

          const neural = data.neuralApps ?? 2;
          const software = data.softwareApps ?? 5;
          const design = data.designApps ?? 3;

          const getDemandPercentage = (count: number) => {
            if (count === 0) return '35%';
            return `${Math.min(100, 35 + count * 15)}%`;
          };

          setClusters([
            { t: 'Circuit Simulation & Power Grid', d: 'Electronics, hardware hacking and routing', p: getDemandPercentage(neural), status: 'Active' },
            { t: 'Software & Core Programming', d: 'Software engineering & systems programming', p: getDemandPercentage(software), status: 'Active' },
            { t: '3D Design & Printing', d: 'Computer-aided design and subtractive manufacturing', p: getDemandPercentage(design), status: 'Active' },
          ]);
        } else {
          // If public metrics do not exist yet in firestore, fall back to presets
          setTraineeCount(120);
          setProjectCount(45);
          setMemberCount(180);
          setClusters([
            { t: 'Circuit Simulation & Power Grid', d: 'Electronics, hardware hacking and routing', p: '35%', status: 'Active' },
            { t: 'Software & Core Programming', d: 'Software engineering & systems programming', p: '35%', status: 'Active' },
            { t: '3D Design & Printing', d: 'Computer-aided design and subtractive manufacturing', p: '35%', status: 'Active' },
          ]);
        }
      }, (err) => {
        // Fallback gracefully on any reading issue
        setTraineeCount(120);
        setProjectCount(45);
        setMemberCount(180);
      });
    }

    return () => {
      unsubscribeCourses();
      unsubscribeClass();
      unsubscribeStats();
      unsubscribeTrainees();
      unsubscribeProjects();
      unsubscribeMembers();
      unsubscribePublicMetrics();
    };
  }, [user, isStaff]);

  return (
    <div className="space-y-8 pb-20 text-black dark:text-white transition-colors">
      {/* Hero / Terminal Section */}
      <section className="pt-4">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-1 w-full">
          <div className="bg-slate-100 dark:bg-slate-950 rounded-2xl p-6 h-full border border-slate-200 dark:border-white/5 relative overflow-hidden group transition-colors">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] group-hover:bg-blue-600/20 transition-all"></div>
            
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center gap-3 mb-8 flex-wrap">
                {generalClassLive ? (
                  <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-md text-[10px] font-mono tracking-widest uppercase shadow-sm">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                    </span>
                    Live Academic Broadcast Active
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1 bg-slate-200/50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-400 rounded-md text-[10px] font-mono tracking-widest uppercase shadow-sm">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500"></span>
                    </span>
                    Ecosystem Workspace Connected
                  </div>
                )}
                <div className="px-3 py-1 bg-slate-200/50 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-md text-[10px] font-mono text-slate-700 dark:text-slate-400 uppercase tracking-widest">
                  {dateString} • {timeString} UTC
                </div>
              </div>
              
              <div className="flex-1">
                <motion.h1 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-4xl md:text-6xl font-bold uppercase tracking-tighter leading-none mb-6 italic text-black dark:text-white transition-colors">
                  Advancing <br />
                  <span className="text-blue-600 dark:text-blue-500 drop-shadow-[0_0_15px_rgba(37,99,235,0.4)]">Global Tech</span> <br />
                  Infrastructures
                </motion.h1>
                <p className="text-slate-800 dark:text-slate-200 text-sm font-bold max-w-lg leading-relaxed mb-10 italic">
                  Young Engineers Organization is the primary node for technical excellence, 
                  deploying scalable solutions and cultivating next-generation engineering and technology talent.
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link to="/courses" className="btn-futuristic px-8">Initialize Training</Link>
                <Link to="/services" className="btn-outline-glass px-8">System Services</Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.1 }}
            className="glass-card p-6 glass-card-hover group cursor-default transition-all bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 shadow-sm"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-blue-600/10 border border-blue-500/20 rounded-lg text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <stat.icon className="w-5 h-5" />
              </div>
              <span className="mono-tag bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400">{stat.grow}</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-[0.2em] mb-1">{stat.label}</p>
            <div className="flex items-end gap-2 text-black dark:text-white">
              <h3 className="text-3xl font-black tracking-tighter">{stat.value}</h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-1">{stat.detail}</p>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Main Feature Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-white/5 flex justify-between items-center bg-slate-50/50 dark:bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4 text-blue-500" />
              <h4 className="text-xs font-black uppercase tracking-widest text-black dark:text-white">Active Training Pathways</h4>
            </div>
            <Link to="/courses" className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-500 hover:text-black dark:hover:text-white transition-colors italic">See More</Link>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-white/5 transition-colors">
            {clusters.map((node, i) => (
              <div key={i} className="p-6 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors group">
                <div className="space-y-1">
                  <h5 className="text-sm font-black uppercase tracking-tight text-black dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{node.t}</h5>
                  <p className="text-xs text-slate-900 dark:text-slate-100 font-black italic">{node.d}</p>
                </div>
                <div className="flex items-center gap-8 text-right">
                  <div className="hidden sm:block">
                     <p className="text-[10px] text-slate-800 dark:text-slate-200 font-black uppercase tracking-widest mb-1 italic">Enrollment Demand</p>
                     <p className="text-xs font-mono text-black dark:text-white">{node.p}</p>
                  </div>
                  <div className="px-3 py-1 bg-white/50 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded text-[9px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                    {node.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-blue-600 dark:bg-blue-700 rounded-3xl p-8 text-white relative overflow-hidden group shadow-2xl shadow-blue-600/20">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 blur-3xl rounded-full translate-x-20 -translate-y-20 group-hover:scale-150 transition-transform"></div>
          <div className="relative z-10 flex flex-col h-full">
            <h4 className="text-[10px] text-blue-100 font-black uppercase tracking-[0.2em] mb-8 italic">Priority Uplink</h4>
            <div className="mb-auto">
              <h3 className="text-2xl font-black uppercase tracking-tighter italic leading-none mb-4">Enterprise <br /> Grade Solutions</h3>
              <p className="text-sm text-blue-100 font-medium leading-relaxed opacity-80 mb-8 italic">
                Request a dedicated technical cluster for your organization. High-availability, low-latency deployments.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="bg-white/10 backdrop-blur border border-white/10 rounded-xl p-4">
                 <p className="text-[10px] text-blue-200 font-black uppercase tracking-[0.15em] mb-2 italic">Available Capacity</p>
                 <div className="flex items-center gap-2">
                   <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                   <span className="text-lg font-black tracking-tighter">842.5 TB/s</span>
                 </div>
              </div>
              <Link to="/contact" className="w-full py-4 bg-white text-blue-600 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-slate-100 transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-900/20">
                Connect Now <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
