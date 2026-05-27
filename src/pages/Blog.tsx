import React from 'react';
import { motion } from 'motion/react';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Blog() {
  const posts = [
    {
      title: 'The Future of AI in Circuit Simulation',
      slug: 'ai-circuit-sim',
      excerpt: 'How machine learning is revolutionizing the way engineers test and predict hardware stability.',
      author: 'Dr. Sarah Chen',
      date: 'May 12, 2026',
      img: 'https://picsum.photos/seed/tech1/800/600',
      category: 'Tech Article'
    },
    {
      title: 'Student Success Story: From Code to Cloud',
      slug: 'success-story-cloud',
      excerpt: 'How Mark Johnson built a revolutionary SaaS platform after completing our Web Dev bootcamp.',
      author: 'YEO Admissions',
      date: 'May 10, 2026',
      img: 'https://picsum.photos/seed/success/800/600',
      category: 'Student Story'
    },
    {
      title: 'YEO Annual Tech Summit 2026',
      slug: 'tech-summit-2026',
      excerpt: 'Highlights and key takeaways from our biggest event of the year, held in the Silicon Valley of Asia.',
      author: 'Organization News',
      date: 'May 05, 2026',
      img: 'https://picsum.photos/seed/event/800/600',
      category: 'Events'
    }
  ];

  return (
    <div className="py-24 bg-white dark:bg-slate-950 min-h-screen text-black dark:text-white transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-24">
          <h1 className="text-5xl font-bold mb-8 italic tracking-tight font-display">Engineering Insights</h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 font-medium italic">
            Latest articles, student success stories, and organization updates from the YEO community.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {posts.map((post, i) => (
            <motion.article
              key={post.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col group bg-slate-50 dark:bg-slate-900/50 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 transition-all hover:border-brand-500/30"
            >
              <Link to={`/blog/${post.slug}`} className="relative aspect-[16/10] overflow-hidden rounded-[2rem] mb-8">
                <img 
                  src={post.img} 
                  alt={post.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-6 left-6">
                  <span className="px-4 py-1.5 bg-brand-600 text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-full shadow-lg">
                    {post.category}
                  </span>
                </div>
              </Link>
              
              <div className="flex items-center gap-6 text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-6">
                <div className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5 text-brand-600" /> {post.date}</div>
                <div className="flex items-center gap-2"><User className="w-3.5 h-3.5 text-brand-600" /> {post.author}</div>
              </div>
              
              <h2 className="text-2xl font-bold mb-6 group-hover:text-brand-600 transition-colors leading-tight italic tracking-tight">
                <Link to={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              
              <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed text-sm font-medium">
                {post.excerpt}
              </p>
              
              <Link to={`/blog/${post.slug}`} className="mt-auto flex items-center gap-3 font-black text-[10px] uppercase tracking-widest text-black dark:text-white group-hover:text-brand-600 group-hover:gap-4 transition-all">
                Read Article <ArrowRight className="w-4 h-4 text-brand-600" />
              </Link>
            </motion.article>
          ))}
        </div>

        {/* Newsletter Section */}
        <div className="mt-32 p-12 md:p-24 bg-brand-50 dark:bg-brand-900/10 border border-brand-100 dark:border-brand-900/20 rounded-[4rem] text-center">
           <h2 className="text-3xl md:text-5xl font-bold mb-8 italic tracking-tighter">Stay updated with YEO</h2>
           <p className="text-slate-600 dark:text-slate-400 text-lg mb-12 max-w-2xl mx-auto font-medium">
             Get the latest tech articles and organization updates delivered directly to your inbox.
           </p>
           <form className="max-w-md mx-auto flex flex-col sm:flex-row gap-4">
              <input 
                type="email" 
                placeholder="OPERATOR@EMAIL.ORG" 
                className="flex-grow px-8 py-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold text-xs tracking-widest text-black dark:text-white"
              />
              <button className="btn-primary py-5 px-10 shrink-0 text-xs font-black tracking-widest">
                SUBSCRIBE
              </button>
           </form>
        </div>
      </div>
    </div>
  );
}
