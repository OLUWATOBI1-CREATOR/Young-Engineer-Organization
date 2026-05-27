import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Tag } from 'lucide-react';

import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function Portfolio() {
  const [filter, setFilter] = useState('All');
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPortfolio() {
      try {
        const q = query(collection(db, 'portfolio'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchPortfolio();
  }, []);

  const categories = ['All', ...Array.from(new Set(projects.map(p => p.category)))];
  const filteredProjects = filter === 'All' ? projects : projects.filter(p => p.category === filter);

  return (
    <div className="py-24 bg-slate-50 dark:bg-slate-950 min-h-screen text-black dark:text-white transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-12">
          <div className="max-w-2xl">
            <h1 className="text-5xl font-bold mb-8 italic font-display">Our Portfolio</h1>
            <p className="text-xl text-slate-950 dark:text-slate-100 font-black">
              A showcase of projects developed by our team and top-performing students. 
              Engineering solutions for the modern world.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {categories.map(c => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`px-6 py-3 rounded-full text-sm font-bold transition-all ${
                  filter === c 
                    ? 'bg-brand-900 text-white shadow-lg shadow-brand-100' 
                    : 'bg-white dark:bg-slate-900 text-slate-950 dark:text-slate-100 border border-slate-300 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, i) => (
              <motion.div
                key={project.id || project.title}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] shadow-sm overflow-hidden hover:border-brand-100 transition-all"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img 
                    src={project.img} 
                    alt={project.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-brand-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px]">
                    <a href={project.link || '#'} target="_blank" rel="noopener noreferrer" className="bg-white text-brand-900 p-4 rounded-full shadow-2xl transform translate-y-4 group-hover:translate-y-0 transition-transform">
                       <ExternalLink className="w-6 h-6" />
                    </a>
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 mb-3 font-bold text-[10px] uppercase tracking-widest">
                    <Tag className="w-3.5 h-3.5" /> {project.category}
                  </div>
                  <h3 className="text-2xl font-bold mb-4 italic tracking-tight">{project.title}</h3>
                  <p className="text-slate-950 dark:text-slate-100 text-xs font-black uppercase tracking-widest">
                    Built with: <span className="text-blue-700 dark:text-blue-400">{project.tech}</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {!loading && filteredProjects.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-2xl text-slate-950 dark:text-slate-100 font-black italic">No projects found in this category.</p>
          </div>
        )}
        {loading && (
          <div className="py-20 text-center">
            <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-950 dark:text-slate-100 font-black italic">Loading Portfolio...</p>
          </div>
        )}
      </div>
    </div>
  );
}
