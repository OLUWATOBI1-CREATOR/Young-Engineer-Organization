import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Shield, Cpu, MessageSquare, Lightbulb, Zap, ArrowRight, CheckCircle2, X, Terminal, Compass, Flame, ArrowUpRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Services() {
  const [selectedService, setSelectedService] = useState<any | null>(null);
  const [hoveredSpecIndex, setHoveredSpecIndex] = useState<number | null>(null);
  const navigate = useNavigate();

  const services = [
    {
      title: 'Web & App Development',
      desc: 'High-performance, scalable web applications and mobile apps built with modern tech stacks.',
      icon: Globe,
      features: ['React/Next.js', 'Native Apps', 'Cloud Infrastructure'],
      detailedDesc: 'We design and engineer client-centric applications focusing on speed, seamless UX, and resilient security. Our development processes adhere to modern Agile methodologies and DevOps continuous delivery principles.',
      specsList: [
        { label: 'Frontend Stack', val: 'Vite, SSR React, Next.js, Tailwind CSS' },
        { label: 'Mobile Solutions', val: 'React Native, Flutter, Swift/Kotlin native' },
        { label: 'Cloud Architecture', val: 'Google Cloud Platform (GCP), AWS, Firebase' },
        { label: 'Database Integrity', val: 'Firestore, PostgreSQL, Redis, MongoDB' },
        { label: 'SLA Guarantee', val: '99.9% application uptime optimization' }
      ]
    },
    {
      title: 'Software Solutions',
      desc: 'Custom enterprise software tailored to your organization\'s specific operational needs.',
      icon: Zap,
      features: ['CRM Systems', 'Automation Tools', 'ERP Logic'],
      detailedDesc: 'Automate business intelligence, resource allocations, and operational tasks. Our custom systems eliminate redundant workflows and connect legacy tools with modern distributed pipelines.',
      specsList: [
        { label: 'System Integration', val: 'Full CRM, ERP, HRMS bi-directional sync' },
        { label: 'Job Scheduling', val: 'Distributed queues, cron-triggers, event-bus logic' },
        { label: 'Security & Auth', val: 'Enterprise OAuth, SAML, JWT multi-factor' },
        { label: 'Data Analytics', val: 'Real-time interactive user telemetry & d3 charts' },
        { label: 'Scale Potential', val: 'Auto-scaling stateless container solutions' }
      ]
    },
    {
      title: 'Technical Consulting',
      desc: 'Expert guidance on engineering projects, tech stack selection, and digital transformation.',
      icon: Lightbulb,
      features: ['System Design', 'Code Audits', 'Tech Stacks'],
      detailedDesc: 'Receive veteran guidance on software planning, architectural selection, performance tuning, and digital roadmap execution to ensure long-term stability and cost savings.',
      specsList: [
        { label: 'Advisory Mode', val: 'CTO-as-a-service SLA, structured team syncs' },
        { label: 'Codebase Review', val: 'Security diagnostics, performance bottlenecks, architecture mapping' },
        { label: 'Tech Stack Audit', val: 'Comparison models, scalability mapping, cloud billing audits' },
        { label: 'Feasibility Runs', val: 'Rapid proof-of-concept systems, custom system diagrams' },
        { label: 'Delivery Model', val: 'Rigorous architectural roadmap and assessment reports' }
      ]
    },
    {
      title: 'Circuit & Hardware Design',
      desc: 'Precision circuit board design and simulation services for electronic engineering projects.',
      icon: Cpu,
      features: ['PCB Layout', 'Simulations', 'Prototyping'],
      detailedDesc: 'Our hardware engineering services translate concepts into physical, field-ready circuit board designs. We support everything from schematic design to firmware matching.',
      specsList: [
        { label: 'EDA Platforms', val: 'Altium Designer, KiCAD, LTSpice simulation' },
        { label: 'PCB Complexity', val: 'Multi-layer layout (up to 12 layers) impedance matching' },
        { label: 'Signal Integrity', val: 'Thermal maps, high-frequency simulations, power noise testing' },
        { label: 'Fabrication Outputs', val: 'Full Gerber sets, BOM selection files, pickup-place templates' },
        { label: 'IoT Transceivers', val: 'BLE, Wi-Fi 6E, Zigbee antenna and microcontroller circuits' }
      ]
    },
    {
      title: 'Training & Workshops',
      desc: 'Corporate and individual training sessions in various technical disciplines.',
      icon: MessageSquare,
      features: ['Technical Upskilling', 'Workshops', 'Mentorship'],
      detailedDesc: 'Accelerate your team\'s progress or master critical technical paradigms under direct instruction. Our classes prioritize active project creation and continuous assessment.',
      specsList: [
        { label: 'Curriculums', val: 'Next.js 15+, Cloud Databases, Hardware Prototyping, Cybersecurity fundamentals' },
        { label: 'Delivery Model', val: 'Hybrid live sessions, interactive sandbox repos, code reviews' },
        { label: 'Assessment', val: 'Integrated hands-on assignments with Firestore data sync' },
        { label: 'Accreditation', val: 'Verifiable cryptographically secured student certificates' },
        { label: 'Alumni Support', val: 'Dedicated career guidance, active discussion communities' }
      ]
    },
    {
      title: 'Cybersecurity Audits',
      desc: 'Protecting your digital assets with comprehensive security assessments and hardening.',
      icon: Shield,
      features: ['Penetration Testing', 'Security Hardening', 'Risk Assessment'],
      detailedDesc: 'Identify weak logical chains, unauthorized ingress channels, and obsolete packages before malicious third parties can exploit them. We deliver active solutions, not just static lists.',
      specsList: [
        { label: 'Vulnerability Sweep', val: 'OWASP Top 10 automated sweeps & direct custom exploits' },
        { label: 'Identity Testing', val: 'JWT verification strengths, token expiration tests, credential spoof checks' },
        { label: 'Network Integrity', val: 'Open port map checks, router settings validation, firewall tests' },
        { label: 'Audit Handouts', val: 'Detailed bug logs with live code refactoring templates' },
        { label: 'Re-audit Check', val: 'Certified compliance document supplied upon successful verification' }
      ]
    }
  ];

  return (
    <div className="space-y-12 pb-20">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 pb-10 border-b border-white/5">
        <div className="max-w-3xl">
           <h1 className="text-4xl font-black uppercase tracking-tighter text-black dark:text-white italic">Service Solutions</h1>
            <p className="text-sm text-slate-900 dark:text-slate-100 font-black italic mt-2">“Beyond education, we provide industry-leading digital and engineering solutions to help organizations thrive.”</p>
        </div>
        <motion.div
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="w-full lg:w-auto"
        >
          <Link to="/contact" className="btn-futuristic whitespace-nowrap px-8 block text-center">INITIATE CONSULTATION</Link>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, type: 'spring', stiffness: 200, damping: 22 }}
            className="flex flex-col group h-full"
          >
            <div className="glass-card glass-card-hover p-8 flex-1 flex flex-col group transition-all relative overflow-hidden">
              <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-600/10 group-hover:border-blue-500/30 transition-all mb-8 shadow-xl">
                <s.icon className="w-7 h-7" />
              </div>
              
              <h3 className="text-xl font-black uppercase tracking-tight mb-4 text-black dark:text-white group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">{s.title}</h3>
              <p className="text-xs text-slate-900 dark:text-slate-100 mb-8 leading-relaxed font-black flex-1 italic">
                {s.desc}
              </p>
              
              <div className="space-y-2 mb-8 py-4 border-y border-white/5">
                {s.features.map(f => (
                  <div key={f} className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-slate-100">
                    <CheckCircle2 className="w-3 h-3 text-blue-500" />
                    {f}
                  </div>
                ))}
              </div>

              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedService(s)}
                className="btn-outline-glass w-full border-white/10 group-hover:border-blue-500/40 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 flex items-center justify-center gap-2 font-black text-xs uppercase cursor-pointer"
              >
                Detailed Specs <ArrowUpRight className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Corporate Badge */}
      <div className="bg-blue-600 text-white p-10 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-10 rounded-[32px] shadow-2xl shadow-blue-600/20 relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full group-hover:scale-150 transition-transform"></div>
         <div className="max-w-xl text-center lg:text-left relative z-10">
            <h2 className="text-4xl font-black uppercase tracking-tighter italic mb-4 leading-none">Custom Technical <br /> Ecosystems</h2>
            <p className="text-blue-100 text-sm font-medium tracking-wide opacity-80">
              Our engineering team specializes in complex integrations and high-availability systems. 
              Let's discuss your project specifics and deployment requirements.
            </p>
         </div>
         <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto relative z-10">
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="flex-1 sm:flex-none"
            >
              <Link to="/contact" className="py-4 px-10 bg-white text-blue-600 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-slate-50 transition-all text-center block">Start a Project</Link>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="flex-1 sm:flex-none"
            >
              <Link to="/portfolio" className="py-4 px-10 border border-white/20 text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-all text-center block backdrop-blur">View Portfolio</Link>
            </motion.div>
         </div>
      </div>

      {/* Interactive Modal overlay */}
      <AnimatePresence>
        {selectedService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10">
            {/* Background glass overlay */}
            <motion.div 
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedService(null)}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-40 cursor-pointer"
            ></motion.div>

            {/* Modal Dialog Box */}
            <motion.div
              key="modal"
              initial={{ opacity: 0, scale: 0.92, y: 35 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 35 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-2xl overflow-y-auto max-h-[90vh] max-w-2xl w-full relative z-50 p-6 sm:p-10 text-slate-900 dark:text-white"
            >
              {/* Close Button */}
              <motion.button 
                whileHover={{ rotate: 90, scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedService(null)}
                className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </motion.button>

              {/* Service Header Info */}
              <div className="flex items-center gap-4 mb-6 pt-4 sm:pt-0">
                <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/25 text-blue-500 rounded-xl flex items-center justify-center">
                  <selectedService.icon className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <span className="text-[10px] font-black tracking-widest text-blue-500 uppercase flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-blue-500 fill-blue-500" /> SERVICE SOLUTION
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight italic">{selectedService.title}</h2>
                </div>
              </div>

              {/* Detailed Description */}
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-8 leading-relaxed font-black italic border-l-4 border-blue-500 pl-4 bg-slate-50 dark:bg-slate-800/40 py-3.5 pr-3 rounded-r-xl">
                "{selectedService.detailedDesc}"
              </p>

              {/* Technical Specifications */}
              <div className="mb-8">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-blue-500" /> TECHNICAL SPECIFICATIONS
                </h4>
                <div className="space-y-3 bg-slate-50 dark:bg-slate-950/40 p-5 sm:p-6 rounded-2xl border border-slate-100 dark:border-slate-800/60 font-mono">
                  {selectedService.specsList?.map((spec: any, index: number) => (
                    <motion.div 
                      key={index}
                      onMouseEnter={() => setHoveredSpecIndex(index)}
                      onMouseLeave={() => setHoveredSpecIndex(null)}
                      animate={{ 
                        x: hoveredSpecIndex === index ? 6 : 0,
                        backgroundColor: hoveredSpecIndex === index ? "rgba(59, 130, 246, 0.05)" : "rgba(59, 130, 246, 0)"
                      }}
                      className="flex flex-col sm:flex-row gap-1 sm:gap-4 justify-between border-b border-slate-200/50 dark:border-slate-800/40 pb-2.5 pt-0.5 last:border-0 last:pb-0 rounded px-2 transition-colors duration-150"
                    >
                      <span className="text-[10px] sm:text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">{spec.label}:</span>
                      <span className="text-xs font-black text-slate-900 dark:text-slate-200 text-left sm:text-right">{spec.val}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 text-center">
                <motion.div 
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1"
                >
                  <button 
                    onClick={() => {
                      setSelectedService(null);
                      navigate('/contact', { state: { prefilledSubject: `Initiate ${selectedService.title}` } });
                    }}
                    className="w-full text-center py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black uppercase tracking-[0.15em] rounded-xl transition-all shadow-xl shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Compass className="w-4 h-4" /> INITIATE WORK REQUEST
                  </button>
                </motion.div>
                
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedService(null)}
                  className="py-4 px-6 border border-slate-200 dark:border-slate-700 bg-transparent dark:bg-slate-800/35 hover:bg-slate-50 dark:hover:bg-slate-800 font-black uppercase tracking-[0.15em] hover:text-slate-900 dark:hover:text-white text-[11px] text-slate-500 dark:text-slate-400 transition-all rounded-xl cursor-pointer"
                >
                  Dismiss
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}


