import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronLeft, Calendar, User, Share2, Facebook, Twitter, Linkedin } from 'lucide-react';

export default function BlogPost() {
  const { slug } = useParams();

  // Mock post content
  const post = {
    title: slug?.replace(/-/g, ' ').toUpperCase() || 'The Future of Technology',
    category: 'Technology',
    author: 'Dr. Sarah Chen',
    date: 'May 12, 2026',
    img: 'https://picsum.photos/seed/blogdetail/1200/600',
    content: `
      <p class="mb-6 text-xl leading-relaxed text-slate-700">The landscape of technology is shifting more rapidly than ever before. As we enter the second half of 2026, several key trends are emerging that will define the next decade of engineering.</p>
      
      <h3 class="text-2xl font-bold mb-4 mt-12">1. AI-Accelerated Design</h3>
      <p class="mb-6 text-lg leading-relaxed text-slate-600">The integration of artificial intelligence into engineering workflows is no longer a luxury—it's a necessity. From automatically optimizing PCB layouts to predicting structural failures in 3D prints, AI is acting as a force multiplier for young engineers.</p>
      
      <h3 class="text-2xl font-bold mb-4 mt-12">2. Decentralized Learning</h3>
      <p class="mb-6 text-lg leading-relaxed text-slate-600">The way we gain technical skills is becoming more modular. Platforms like YEO are at the forefront, providing focused, project-based training that translates immediately to professional impact.</p>
      
      <blockquote class="border-l-4 border-brand-600 pl-8 my-12 italic text-2xl font-display text-slate-800 leading-tight">
        "The fastest way to learn engineering is to build something that solves a real-world problem."
      </blockquote>
      
      <h3 class="text-2xl font-bold mb-4 mt-12">3. Sustainable Hardware</h3>
      <p class="mb-6 text-lg leading-relaxed text-slate-600">We're seeing a massive push towards sustainable materials and repairable design. The "throwaway" culture of the 2010s is being replaced by a circular engineering philosophy.</p>
    `
  };

  return (
    <div className="py-24 bg-white min-h-screen">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link to="/blog" className="inline-flex items-center gap-2 text-slate-400 hover:text-brand-600 transition-colors mb-12 font-bold text-sm">
           <ChevronLeft className="w-5 h-5" /> Back to Blog
        </Link>
        
        <motion.header 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <span className="px-4 py-1.5 bg-brand-50 text-brand-600 text-[10px] font-bold uppercase tracking-[0.2em] rounded-full mb-8 inline-block">
            {post.category}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold mb-8 leading-tight italic font-display">{post.title}</h1>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 pt-8 border-t border-slate-100">
             <div className="flex items-center gap-4">
                <img 
                  src="https://picsum.photos/seed/sarah/100/100" 
                  alt={post.author} 
                  className="w-12 h-12 rounded-2xl object-cover" 
                  referrerPolicy="no-referrer"
                />
                <div>
                   <div className="text-sm font-bold text-slate-800">{post.author}</div>
                   <div className="text-xs text-slate-400 font-medium">May 12, 2026 • 8 min read</div>
                </div>
             </div>
             
             <div className="flex items-center gap-3">
                <button className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:text-brand-600 hover:bg-brand-50 transition-all">
                   <Share2 className="w-5 h-5" />
                </button>
                <div className="flex gap-2">
                   {[Facebook, Twitter, Linkedin].map((Icon, i) => (
                     <button key={i} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:text-brand-600 transition-all">
                        <Icon className="w-5 h-5" />
                     </button>
                   ))}
                </div>
             </div>
          </div>
        </motion.header>

        <div className="rounded-[4rem] overflow-hidden mb-16 aspect-[2/1] shadow-2xl">
           <img 
            src={post.img} 
            alt={post.title} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
           />
        </div>

        <div 
          className="prose prose-lg max-w-none prose-slate prose-headings:font-display prose-headings:italic"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
        
        <div className="mt-20 pt-12 border-t border-slate-100">
           <div className="flex flex-wrap gap-4">
              {['Engineering', 'Future Tech', 'AI', 'Hardware'].map(tag => (
                <span key={tag} className="px-5 py-2 bg-slate-50 text-slate-500 font-bold text-xs rounded-full cursor-default">
                   #{tag}
                </span>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
}
