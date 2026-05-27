import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, Clock, BarChart, Award, ChevronLeft, Users } from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function CourseDetail() {
  const { id } = useParams();
  const [courseStatus, setCourseStatus] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCourseStatus() {
      if (!id) return;
      try {
        const snap = await getDoc(doc(db, 'courses', id));
        if (snap.exists()) {
          setCourseStatus(snap.data().status || 'open');
        }
      } catch (err) {
        console.warn('Could not fetch course status in CourseDetail:', err);
      }
    }
    fetchCourseStatus();
  }, [id]);

  const courseData: Record<string, { desc: string, author: string }> = {
    'software-dev': {
      desc: 'Software development is more than writing code — it’s about building solutions that impact lives. Stay curious, stay determined, and keep improving. The world needs what you can create.',
      author: 'Oluwamuyiwa Z Adesunloye'
    },
    'coding-101': {
      desc: 'Every line of code you write is a step closer to solving real problems and building something meaningful. Don’t be afraid to start small — greatness in tech begins with consistency. Your future as a creator starts here.',
      author: 'David Arulefela'
    },
    '3d-design': {
      desc: 'Turn imagination into reality. With 3D design and modeling, you’re not just creating visuals — you’re shaping ideas into experiences. Dare to think beyond limits and bring your vision to life.',
      author: 'Lamin Cham'
    },
    'circuit-sim': {
      desc: 'Understanding circuits means understanding how the world powers itself. Every simulation you run sharpens your mind and brings you closer to mastering real-world systems. Keep exploring, keep building.',
      author: 'David Arulefela'
    },
    'web-dev-pro': {
      desc: 'The web is your platform to build, connect, and innovate from front to back. Master both the design and the logic behind powerful applications. Start now, stay consistent, and create solutions the world can use.',
      author: 'Pateh Kah'
    }
  };

  const currentCourse = id ? courseData[id] : null;

  const course = {
    title: id === 'coding-101' ? 'Coding Foundations' : id === 'software-dev' ? 'Software Development' : id?.replace(/-/g, ' ').toUpperCase() || 'Dynamic Tech Program',
    desc: currentCourse?.desc || 'Deep dive into advanced engineering topics. This program is designed to take students from theoretical foundations to practical industry-scale implementation.',
    author: currentCourse?.author || 'YEO Engineering Team',
    duration: id === 'coding-101' ? '8 Weeks' : id === 'software-dev' ? '10 Weeks' : '12 Weeks',
    level: 'Intermediate',
    category: id === 'coding-101' ? 'Software Development' : id === 'software-dev' ? 'Software Engineering' : 'Engineering',
    outcomes: id === 'coding-101' ? [
      'Python',
      'HTML',
      'JavaScript',
      'CSS',
      'C++',
      'C'
    ] : id === 'software-dev' ? [
      'Programming Fundamentals',
      'Data Structures and Algorithms',
      'Object-Oriented Programming (OOP)',
      'Software Engineering Principles',
      'Version Controls',
      'Data base',
      'Testing & Debugging'
    ] : [
      'Master industry-standard tools and frameworks',
      'Build a professional portfolio of real-world projects',
      'Receive a verfied professional certificate',
      'Gain priority access to YEO career placement network'
    ]
  };

  let courseImg = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80'; // fallback
  if (id === 'coding-101') courseImg = 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&q=80';
  if (id === '3d-design') courseImg = 'https://images.unsplash.com/photo-1616423640778-28d1b53229bd?w=1200&q=80';
  if (id === 'circuit-sim') courseImg = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80';
  if (id === 'web-dev-pro') courseImg = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=80';
  if (id === 'software-dev') courseImg = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80';

  return (
    <div className="py-24 bg-white dark:bg-slate-900 min-h-screen text-black dark:text-white transition-colors">
      <div className="container mx-auto px-4">
        <Link to="/courses" className="inline-flex items-center gap-2 text-slate-800 dark:text-slate-200 hover:text-brand-600 transition-colors mb-12 font-black text-sm italic">
           <ChevronLeft className="w-5 h-5" /> Back to Catalog
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span className="px-4 py-1.5 bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-[10px] font-bold uppercase tracking-[0.2em] rounded-full mb-8 inline-block">
              {course.category}
            </span>
            <h1 className="text-4xl md:text-6xl font-bold mb-8 italic tracking-tight text-black dark:text-white">{course.title}</h1>
            <p className="text-xl text-slate-900 dark:text-slate-100 mb-12 leading-relaxed font-black italic">
              {course.desc}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-16">
               {[
                 { icon: Clock, label: 'Duration', val: course.duration },
                 ...(course.level ? [{ icon: BarChart, label: 'Level', val: course.level }] : []),
                 { icon: Award, label: 'Certification', val: 'Available' },
               ].map(item => (
                 <div key={item.label} className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/50 transition-all hover:bg-slate-100 dark:hover:bg-slate-700">
                    <item.icon className="w-6 h-6 text-brand-600 dark:text-brand-400 mb-4" />
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-100 mb-1">{item.label}</div>
                    <div className="font-black text-slate-950 dark:text-slate-50">{item.val}</div>
                 </div>
               ))}
            </div>

            <div className="space-y-6 mb-16">
               <h3 className="text-xl font-bold italic border-b border-slate-100 dark:border-slate-800 pb-4 text-black dark:text-white">Learning Outcomes</h3>
               <div className="space-y-4">
                  {course.outcomes.map(out => (
                    <div key={out} className="flex items-start gap-4 text-slate-900 dark:text-slate-100 font-bold italic">
                       <div className="w-6 h-6 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                       </div>
                       <span>{out}</span>
                    </div>
                  ))}
               </div>
            </div>

            <div className="flex gap-4">
               {courseStatus === 'closed' ? (
                 <div className="px-8 py-5 text-md font-black uppercase text-center bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-400 rounded-2xl select-none">
                   Enrollments Closed
                 </div>
               ) : (
                 <Link 
                  to={`/apply?course=${id}`}
                  className="btn-primary px-12 py-5 text-lg inline-block text-center"
                 >
                   Register for this Program
                 </Link>
               )}
               <button className="btn-secondary py-5 px-8">
                  <Users className="w-5 h-5" /> Download Syllabus
               </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
             <img 
               src={courseImg}
               alt={course.title} 
               className="rounded-[4rem] aspect-[3/4] object-cover shadow-2xl grayscale hover:grayscale-0 transition-all duration-700 border border-slate-100 dark:border-slate-800"
               referrerPolicy="no-referrer"
             />
             <div className="absolute -bottom-8 -left-8 bg-brand-900 p-10 rounded-[3rem] text-white shadow-2xl max-w-xs md:max-w-sm">
                <p className="text-lg italic font-display leading-tight opacity-90">
                  “{course.desc}”
                </p>
                <div className="mt-6 font-bold text-sm text-brand-400">— {course.author}</div>
             </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
