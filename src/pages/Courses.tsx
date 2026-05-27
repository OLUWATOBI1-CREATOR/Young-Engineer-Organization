import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, BarChart, Award, ChevronRight, Search, Filter, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

const defaultCourses = [
  {
    id: 'software-dev',
    title: 'Software Development',
    category: 'Software Engineering',
    duration: '10 Weeks',
    level: 'Intermediate',
    img: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
    desc: 'Software development is more than writing code — it’s about building solutions that impact lives. Stay curious, stay determined, and keep improving. The world needs what you can create.',
    author: 'Oluwamuyiwa Z Adesunloye'
  },
  {
    id: 'coding-101',
    title: 'Coding Foundations',
    category: 'Software Development',
    duration: '8 Weeks',
    level: 'Intermediate',
    img: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
    desc: 'Every line of code you write is a step closer to solving real problems and building something meaningful. Don’t be afraid to start small — greatness in tech begins with consistency. Your future as a creator starts here.',
    author: 'David Arulefela'
  },
  {
    id: '3d-design',
    title: '3D Design & Modeling',
    category: 'Engineering Design',
    duration: '12 Weeks',
    level: 'Intermediate',
    img: 'https://images.unsplash.com/photo-1616423640778-28d1b53229bd?w=800&q=80',
    desc: 'Turn imagination into reality. With 3D design and modeling, you’re not just creating visuals — you’re shaping ideas into experiences. Dare to think beyond limits and bring your vision to life.',
    author: 'Lamin Cham'
  },
  {
    id: 'circuit-sim',
    title: 'Circuit Simulation',
    category: 'Electrical Engineering',
    duration: '6 Weeks',
    level: 'Advanced',
    img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
    desc: 'Understanding circuits means understanding how the world powers itself. Every simulation you run sharpens your mind and brings you closer to mastering real-world systems. Keep exploring, keep building.',
    author: 'David Arulefela'
  },
  {
    id: 'web-dev-pro',
    title: 'Full-Stack Web Dev',
    category: 'Software Development',
    duration: '16 Weeks',
    level: 'Intermediate',
    img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
    desc: 'The web is your platform to build, connect, and innovate from front to back. Master both the design and the logic behind powerful applications. Start now, stay consistent, and create solutions the world can use.',
    author: 'Pateh Kah'
  }
];

export default function Courses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [staff, setStaff] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadCoursesAndStaff() {
      try {
        // Fetch staff / instructors list
        const staffSnap = await getDocs(collection(db, 'users'));
        const staffMap: Record<string, string> = {};
        staffSnap.docs.forEach(doc => {
          const u = doc.data();
          staffMap[doc.id] = u.displayName || u.email || 'Instructor';
        });
        setStaff(staffMap);

        // Fetch courses from Firestore
        const snapshot = await getDocs(collection(db, 'courses'));
        const dynamicCourses = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        if (dynamicCourses.length > 0) {
          setCourses(dynamicCourses);
        } else {
          setCourses(defaultCourses);
        }
      } catch (err) {
        console.error('Failed to load courses from Firestore, using defaults:', err);
        setCourses(defaultCourses);
      } finally {
        setLoading(false);
      }
    }
    loadCoursesAndStaff();
  }, []);

  // Filter logic
  const filteredCourses = courses.filter(course => {
    const title = (course.title || '').toLowerCase();
    const category = (course.category || '').toLowerCase();
    const desc = (course.desc || course.description || '').toLowerCase();
    const q = searchQuery.toLowerCase();
    
    const matchesSearch = title.includes(q) || category.includes(q) || desc.includes(q);
    const matchesCategory = selectedCategory === 'All' || 
      category.includes(selectedCategory.toLowerCase()) || 
      selectedCategory.toLowerCase().includes(category);

    return matchesSearch && matchesCategory;
  });

  const categories = ['All', 'Engineering', 'Software', 'Design', 'Business'];

  return (
    <div className="space-y-10 pb-20">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 pb-10 border-b border-white/5">
        <div className="max-w-2xl">
           <h1 className="text-4xl font-black uppercase tracking-tighter text-black dark:text-white italic">Training Portal</h1>
           <p className="text-sm text-slate-800 dark:text-slate-200 font-black italic mt-2">“Developing the next generation of technical leaders through specialized curricula.”</p>
        </div>
        <div className="flex flex-wrap lg:flex-nowrap gap-4 w-full lg:w-auto">
          {/* Category Quick Filter */}
          <div className="flex gap-2 overflow-x-auto pb-1 max-w-full lg:max-w-md">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors ${
                  selectedCategory === cat 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-white/5 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex-1 lg:w-64 bg-white/5 border border-white/10 p-3 flex items-center gap-3 rounded-xl focus-within:border-blue-500/50 transition-all">
             <Search className="w-4 h-4 text-slate-500" />
             <input 
               type="text" 
               placeholder="CRITICAL SEARCH..." 
               value={searchQuery}
               onChange={e => setSearchQuery(e.target.value)}
               className="bg-transparent border-none outline-none text-[10px] font-black uppercase tracking-widest placeholder:text-slate-700 w-full text-black dark:text-white" 
             />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredCourses.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card glass-card-hover overflow-hidden flex flex-col group"
            >
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={course.img || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'} 
                  alt={course.title} 
                  className="w-full h-full object-cover grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-0 right-0 p-4">
                  <span className="mono-tag bg-blue-600 font-black text-white px-3 py-1 border-none shadow-xl">
                    {course.category}
                  </span>
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-black uppercase leading-tight tracking-tight text-black dark:text-white group-hover:text-blue-400 transition-colors">
                    {course.title}
                  </h3>
                </div>
                
                <p className="text-xs text-slate-900 dark:text-slate-200 mb-2 leading-relaxed font-black italic line-clamp-4">
                  “{course.desc || course.description}”
                </p>
                <p className="text-[10px] text-blue-600 dark:text-blue-400 font-black uppercase tracking-widest mb-6">
                  — {course.author || (course.instructorId ? (staff[course.instructorId] || 'Assigned Staff') : 'Training Center Instructor')}
                </p>
                
                <div className="grid grid-cols-3 gap-2 py-4 border-y border-white/5 mb-6 font-black uppercase tracking-widest text-[9px]">
                  <div className="flex flex-col gap-1">
                     <span className="text-slate-900 dark:text-slate-100 font-black">Duration</span>
                     <span className="text-black dark:text-white">{course.duration || '10 Weeks'}</span>
                  </div>
                  <div className="flex flex-col gap-1 border-x border-white/5 px-2 text-center">
                     <span className="text-slate-900 dark:text-slate-100 font-black">Expertise</span>
                     <span className="text-black dark:text-white">{course.level || 'Intermediate'}</span>
                  </div>
                  <div className="flex flex-col gap-1 text-right">
                     <span className="text-slate-900 dark:text-slate-100 font-black">Status</span>
                     <span className={course.status === 'closed' ? "text-rose-500 font-black" : "text-green-500 font-black"}>
                       {course.status === 'closed' ? 'Closed' : 'Open'}
                     </span>
                  </div>
                </div>
                
                {course.status === 'closed' ? (
                  <Link 
                    to={`/courses/${course.id}`} 
                    className="w-full text-center py-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-400 font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-rose-500/15 transition-all"
                  >
                    View Details (Enrollments Closed)
                  </Link>
                ) : (
                  <Link 
                    to={`/courses/${course.id}`} 
                    className="btn-futuristic w-full"
                  >
                    Enroll in Module <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </motion.div>
          ))}
          {filteredCourses.length === 0 && (
            <div className="col-span-full text-center py-20 text-slate-500 font-black uppercase tracking-widest">
              No courses match your criteria.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
