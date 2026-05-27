import React from 'react';
import { motion } from 'motion/react';
import { Target, Eye, ShieldCheck, Heart, Award } from 'lucide-react';

export default function About() {
  const values = [
    { title: 'Excellence', desc: 'Committed to achieving the highest standards in engineering and digital education.', icon: Award },
    { title: 'Integrity', desc: 'Building trust through transparency, honesty, and professional ethics.', icon: ShieldCheck },
    { title: 'Innovation', desc: 'Constantly evolving and embracing the latest technological trends.', icon: Target },
    { title: 'Impact', desc: 'Driven by the desire to make a meaningful difference in the tech ecosystem.', icon: Heart },
  ];

  return (
    <div className="pt-12 pb-24 text-black dark:text-white transition-colors">
      <section className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-brand-600 font-bold uppercase tracking-widest text-sm">Empowering Tomorrow</span>
            <h1 className="text-4xl md:text-6xl font-bold mt-4 mb-8 leading-tight italic tracking-tight">
              About Young Engineers Organization
            </h1>
            <p className="text-lg text-slate-900 dark:text-slate-100 mb-8 leading-relaxed font-black">
              Founded in 2026, YEO was born from a simple vision: to bridge the gap between academic knowledge and industry-ready skills for the next generation of engineers.
            </p>
            <p className="text-lg text-slate-900 dark:text-slate-100 leading-relaxed font-black">
              We provide a comprehensive ecosystem for learning, building, and networking. From software development to 3D design and circuit simulation, we equip young professionals with the tools they need to lead the digital revolution.
            </p>
          </motion.div>
          <div className="relative">
            <div className="aspect-square bg-brand-100 rounded-[4rem] overflow-hidden rotate-3 scale-95 absolute inset-0 -z-10" />
            <img 
              src="https://picsum.photos/seed/team/1000/1000" 
              alt="Our Team" 
              className="rounded-[4rem] object-cover w-full aspect-square shadow-2xl"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white dark:bg-slate-800 py-24 border-y border-slate-100 dark:border-slate-700">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="p-12 bg-slate-50 dark:bg-slate-900/50 rounded-[3rem] border border-slate-100 dark:border-slate-700">
              <div className="w-16 h-16 bg-brand-100 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center text-brand-600 dark:text-brand-400 mb-8">
                <Target className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-bold mb-6 italic font-display">Our Mission</h2>
              <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed">
                To transform talented individuals into future-ready technology leaders by providing world-class training, mentorship, and industry-aligned digital solutions.
              </p>
            </div>
            
            <div className="p-12 bg-brand-900 text-white rounded-[3rem]">
              <div className="w-16 h-16 bg-brand-600/30 rounded-2xl flex items-center justify-center text-brand-400 mb-8">
                <Eye className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-bold mb-6 italic font-display">Our Vision</h2>
              <p className="text-brand-100 text-lg leading-relaxed opacity-90">
                To be the global benchmark for technical excellence and impact, creating a world where innovation is accessible to every young engineer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl font-bold mb-6 italic tracking-tight">Our Core Values</h2>
            <p className="text-slate-900 dark:text-slate-200 text-lg font-bold">
              The principles that guide everything we do, from training programs to software development.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((v, i) => (
              <div key={v.title} className="text-center p-8 group">
                 <div className="inline-flex items-center justify-center w-20 h-20 bg-brand-50 dark:bg-brand-900/20 rounded-3xl text-brand-600 dark:text-brand-400 mb-8 group-hover:scale-110 transition-transform">
                    <v.icon className="w-10 h-10" />
                 </div>
                 <h3 className="text-xl font-bold mb-4 italic tracking-tight text-black dark:text-white">{v.title}</h3>
                 <p className="text-slate-900 dark:text-slate-100 leading-relaxed text-sm font-black text-center">
                    {v.desc}
                 </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 border-t border-slate-100 dark:border-slate-800">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-4xl font-bold mb-6 italic tracking-tight text-black dark:text-white">Our Leadership</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Meet the engineers and visionaries driving the Young Engineers Organization forward.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { name: 'Sarah Chen', role: 'Chief Technical Officer', img: 'https://i.pravatar.cc/300?u=sarah' },
              { name: 'James Wilson', role: 'Director of Education', img: 'https://i.pravatar.cc/300?u=james' },
              { name: 'David A.', role: 'Lead DevOps Engineer', img: 'https://i.pravatar.cc/300?u=david' },
            ].map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center group"
              >
                <div className="relative mb-8 inline-block">
                  <img src={member.img} alt={member.name} className="w-48 h-48 rounded-[2.5rem] object-cover grayscale group-hover:grayscale-0 transition-all duration-500 shadow-xl border border-slate-100 dark:border-slate-800" referrerPolicy="no-referrer" />
                  <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center text-white font-bold italic shadow-lg group-hover:scale-110 transition-transform">Y</div>
                </div>
                <h3 className="text-2xl font-bold mb-2 italic tracking-tight text-black dark:text-white">{member.name}</h3>
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
