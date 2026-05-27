import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Info, FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LegalNotice() {
  const provisions = [
    {
      id: 1,
      title: "Core Mandate",
      content: "The Young Engineers Organization is an independent technology and engineering organization committed to innovation, education, digital transformation, youth empowerment, and societal development."
    },
    {
      id: 2,
      title: "Protected Assets & Intellectual Property",
      content: "All organizational materials, software systems, engineering projects, digital platforms, training resources, publications, logos, documents, innovations, and intellectual properties developed under the Organization shall remain protected under organizational authority unless officially authorized otherwise."
    },
    {
      id: 3,
      title: "Prohibited Actions",
      content: "Unauthorized reproduction, misuse, alteration, distribution, impersonation, or exploitation of organizational materials, systems, or intellectual property without official approval is strictly prohibited."
    },
    {
      id: 4,
      title: "Establishment & Enforcement Powers",
      content: "The Organization reserves the right to establish, modify, interpret, and enforce its rules, policies, operational procedures, and governing frameworks whenever necessary for institutional development, sustainability, security, and operational effectiveness."
    },
    {
      id: 5,
      title: "Mandatory Compliance",
      content: "All staff, trainees, affiliates, and associated participants are required to comply fully with the Constitution, policies, regulations, ethical standards, and directives of the Organization."
    }
  ];

  return (
    <div className="pt-12 pb-24 text-black dark:text-white transition-colors">
      <section className="container mx-auto px-4 max-w-4xl">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-blue-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Hub
          </Link>
        </div>

        {/* Title Block */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <span className="text-brand-600 dark:text-brand-400 font-bold uppercase tracking-widest text-xs">
            Official Promulgation
          </span>
          <h1 className="text-4xl md:text-5xl font-bold mt-3 mb-6 leading-tight italic tracking-tight font-display">
            Legal Notice
          </h1>
          <p className="text-slate-600 dark:text-slate-300 font-bold max-w-2xl leading-relaxed text-sm">
            Please read this document carefully. It defines the legal framework, independent status, and asset protection protocols of the Young Engineers Organization (YEO).
          </p>
        </motion.div>

        {/* Informative Highlights */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-purple-600/5 dark:bg-purple-600/10 border border-purple-500/20 rounded-2xl p-6 mb-12 flex items-start gap-4"
        >
          <ShieldCheck className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-purple-600 dark:text-purple-400 mb-1">
              Independent Technology Charter
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-semibold">
              YEO functions as an autonomous technological and educational body. All ecosystem platforms, proprietary systems, computer-aided designs, and network blueprints are protected by these rules and regulations.
            </p>
          </div>
        </motion.div>

        {/* Core Sections Grid */}
        <div className="space-y-6">
          {provisions.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl transition-all hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono font-bold text-slate-600 dark:text-slate-350 shrink-0">
                  {item.id.toString().padStart(2, '0')}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold text-justify">
                    {item.content}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Statement of Legal Protection */}
        <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-800 text-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            YOUNG ENGINEERS ORGANIZATION © 2026 • CENTRAL LEGAL COUNCIL REGISTERED
          </p>
        </div>
      </section>
    </div>
  );
}
