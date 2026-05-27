import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Send } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, setDoc, increment, getDocs } from 'firebase/firestore';

export default function Apply() {
  const { user, profile } = useAuth();
  const [searchParams] = useSearchParams();
  const initialCourse = searchParams.get('course') || '';
  
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [dbCourses, setDbCourses] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    courseId: initialCourse,
    fullName: '',
    phone: '',
    address: '',
    currentSkills: '',
    desiredSkills: '',
    reason: '',
    codingLanguage: ''
  });

  useEffect(() => {
    async function fetchDbCourses() {
      try {
        const snap = await getDocs(collection(db, 'courses'));
        const fetched = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setDbCourses(fetched);
      } catch (err) {
        console.warn('Could not load dynamic courses in Apply page:', err);
      }
    }
    fetchDbCourses();
  }, []);

  const courses = [
    { id: 'software-dev', title: 'Software Development' },
    { id: 'coding-101', title: 'Coding Foundations' },
    { id: '3d-design', title: '3D Design & Modeling' },
    { id: 'circuit-sim', title: 'Circuit Simulation' },
    { id: 'web-dev-pro', title: 'Full-Stack Web Dev' }
  ];

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    try {
      if (!db) throw new Error("Firebase not initialized");
      await addDoc(collection(db, 'applications'), {
        userId: user.uid,
        userEmail: user.email,
        ...formData,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      // Update global stats
      let statKey = 'software';
      if (formData.courseId === '3d-design') statKey = 'design';
      if (formData.courseId === 'circuit-sim') statKey = 'neural';

      await setDoc(doc(db, 'stats', 'applications_count'), {
        [statKey]: increment(1)
      }, { merge: true });

      setSubmitted(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'applications');
    } finally {
      setLoading(false);
    }
  };

  const selectedCourse = dbCourses.find(c => c.id === formData.courseId) || courses.find(c => c.id === formData.courseId);
  const isCourseClosed = dbCourses.some(c => c.id === formData.courseId && c.status === 'closed');

  if (profile?.role === 'staff') {
    return (
      <div className="py-24 bg-white dark:bg-slate-900 min-h-[calc(100vh-100px)] flex flex-col items-center justify-center -mt-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm mx-4 mb-4 text-black dark:text-white transition-colors">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto text-center px-4"
        >
           <h2 className="text-4xl font-bold mb-6 italic tracking-tight uppercase">Access Restricted</h2>
           <p className="text-xl text-slate-950 dark:text-slate-100 font-black mb-12 leading-relaxed italic">
             Staff members are not permitted to apply for courses. Please use the Staff Portal to manage your assigned training modules.
           </p>
           <Link to="/staff" className="btn-primary px-12 py-4">
             Go to Staff Portal
           </Link>
        </motion.div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="py-24 bg-white dark:bg-slate-900 min-h-[calc(100vh-100px)] flex flex-col items-center justify-center -mt-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm mx-4 mb-4 text-black dark:text-white transition-colors">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto text-center"
        >
           <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-white mx-auto mb-10 shadow-xl shadow-green-100 dark:shadow-green-900/20">
              <Check className="w-12 h-12" />
           </div>
           <h2 className="text-4xl font-bold mb-6 italic tracking-tight">Application Success!</h2>
           <p className="text-xl text-slate-950 dark:text-slate-100 font-black mb-12 leading-relaxed italic">
             Thank you for applying{selectedCourse ? ` to the ${selectedCourse.title} program` : ''}. Our academic team will review your application and get back to you within 3-5 business days.
           </p>
           <Link to="/dashboard" className="btn-primary px-12 py-4">
             Go to Dashboard
           </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-16 bg-white dark:bg-slate-950 min-h-[calc(100vh-100px)] flex flex-col items-center justify-center -mt-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm mx-4 mb-4 text-black dark:text-white transition-colors">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl px-8"
      >
        {!user ? (
          <div className="text-center py-20">
             <h3 className="text-4xl font-bold mb-6 italic tracking-tight">Please log in first</h3>
             <p className="text-slate-950 dark:text-slate-100 font-black mb-10 font-medium text-lg italic">You need an account to track your application progress.</p>
             <Link to="/login" className="btn-primary py-4 px-12 text-lg">Go to Login</Link>
          </div>
        ) : (
          <div>
            <div className="text-center mb-12">
              <h2 className="text-4xl font-black uppercase tracking-tighter italic mb-4">Central Application</h2>
              <p className="text-slate-950 dark:text-slate-100 font-black">Apply for any of our available training modules.</p>
            </div>
            
            <form onSubmit={handleApply} className="space-y-8 bg-slate-50/50 dark:bg-slate-900/50 p-8 md:p-12 rounded-[2rem] border border-slate-100 dark:border-slate-800">
               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 ml-2">Select Course</label>
                 <select
                  required
                  value={formData.courseId}
                  onChange={e => setFormData({...formData, courseId: e.target.value})}
                  className="w-full px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold text-slate-700 dark:text-slate-200 appearance-none"
                 >
                   <option value="" className="text-slate-500 dark:text-slate-400">Choose a program...</option>
                   {(dbCourses.length > 0 ? dbCourses : courses).map(c => (
                     <option key={c.id} value={c.id}>
                       {c.title} {c.status === 'closed' ? ' (CLOSED)' : ''}
                     </option>
                   ))}
                 </select>
                 {isCourseClosed && (
                   <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 font-bold text-xs rounded-2xl mt-3 animate-pulse">
                     ⚠️ This training module is currently closed for registrations. Please select another program.
                   </div>
                 )}
               </div>
               
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 ml-2">Full Name</label>
                     <input 
                      required
                      type="text" 
                      value={formData.fullName}
                      onChange={e => setFormData({...formData, fullName: e.target.value})}
                      className="w-full px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold text-slate-700 dark:text-slate-200" 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 ml-2">Phone Number</label>
                     <input 
                      required
                      type="tel" 
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="w-full px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold text-slate-700 dark:text-slate-200" 
                     />
                  </div>
               </div>
               
               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 ml-2">Physical Address</label>
                 <input 
                  required
                  type="text" 
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className="w-full px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold text-slate-700 dark:text-slate-200" 
                 />
               </div>

               {formData.courseId === 'coding-101' && (
                 <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-6 mt-6">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 ml-2">Students Feedback on the course</label>
                   <input
                     type="text"
                     value={formData.codingLanguage}
                     onChange={(e) => setFormData({...formData, codingLanguage: e.target.value})}
                     placeholder="e.g. Python, HTML, C++"
                     className="w-full px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold text-slate-700 dark:text-slate-200"
                   />
                 </div>
               )}

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 ml-2">Current Skills</label>
                     <input 
                      placeholder="e.g. HTML, Basic Python"
                      type="text" 
                      value={formData.currentSkills}
                      onChange={e => setFormData({...formData, currentSkills: e.target.value})}
                      className="w-full px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold text-slate-700 dark:text-slate-200" 
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 ml-2">Desired Skills</label>
                     <input 
                      placeholder="e.g. React, PCB Design"
                      type="text" 
                      value={formData.desiredSkills}
                      onChange={e => setFormData({...formData, desiredSkills: e.target.value})}
                      className="w-full px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold text-slate-700 dark:text-slate-200" 
                     />
                  </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 ml-2">Why YEO?</label>
                 <textarea 
                  required
                  rows={4}
                  value={formData.reason}
                  onChange={e => setFormData({...formData, reason: e.target.value})}
                  placeholder="Why did you choose Young Engineers Organization?"
                  className="w-full px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold text-slate-700 dark:text-slate-200 resize-none" 
                 />
               </div>

               <div className="pt-6 border-t border-slate-200 dark:border-slate-800 text-center">
                  <button
                    type="submit"
                    disabled={loading || isCourseClosed || (formData.courseId === 'coding-101' && formData.codingLanguage && !['python', 'html', 'javascript', 'css', 'c++', 'c'].includes(formData.codingLanguage.toLowerCase().trim()))}
                    className="btn-primary py-5 px-16 text-lg shadow-xl shadow-brand-100 dark:shadow-brand-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Submitting...' : isCourseClosed ? 'Closed for Applications' : <><Send className="w-5 h-5 mr-2 inline-block" /> Submit Application</>}
                  </button>
                  {isCourseClosed && (
                    <p className="mt-4 text-xs text-rose-500 dark:text-rose-400 font-bold italic">This training program is currently closed. Applications cannot be submitted.</p>
                  )}
                  {formData.courseId === 'coding-101' && formData.codingLanguage && !['python', 'html', 'javascript', 'css', 'c++', 'c'].includes(formData.codingLanguage.toLowerCase().trim()) && (
                    <p className="mt-4 text-xs text-red-500 dark:text-red-400 font-medium italic">Please enter a valid language like Python, HTML, etc.</p>
                  )}
               </div>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
}
