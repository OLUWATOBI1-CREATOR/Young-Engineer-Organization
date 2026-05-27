import React from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, CheckCircle, FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Terms() {
  const termsList = [
    {
      id: 1,
      title: "Agreement and Acceptance",
      content: "Participation, affiliation, employment, or training under the Young Engineers Organization constitutes full acceptance of all constitutional provisions, policies, rules, regulations, procedures, and official directives of the Organization."
    },
    {
      id: 2,
      title: "Conduct and Disciplinary Authority",
      content: "The Organization reserves the authority to discipline, suspend, terminate, or remove any individual whose conduct threatens the integrity, objectives, security, reputation, operations, or welfare of the Organization."
    },
    {
      id: 3,
      title: "Alignment of Initiatives",
      content: "All technological projects, engineering developments, software systems, innovations, research works, and organizational activities shall align with the mission, vision, ethical standards, and objectives of the Organization."
    },
    {
      id: 4,
      title: "Amendment power",
      content: "The Organization reserves the authority to establish additional operational procedures, policies, and administrative regulations whenever necessary."
    },
    {
      id: 5,
      title: "Intellectual Property Rights",
      content: "Intellectual property, engineering systems, software products, digital platforms, innovations, and research developed under the Organization shall remain protected and respected under organizational authority unless otherwise officially agreed."
    },
    {
      id: 6,
      title: "Operational Principles",
      content: "All staff and trainees shall operate under principles of professionalism, accountability, confidentiality, transparency, discipline, teamwork, innovation, and ethical responsibility."
    },
    {
      id: 7,
      title: "Final Administrative Authority",
      content: "The Executive Council shall retain final authority concerning administrative decisions, disciplinary actions, organizational management, policy interpretation, and constitutional enforcement."
    },
    {
      id: 8,
      title: "Governing Amendments",
      content: "The Organization reserves the right to amend, revise, update, or expand its policies, regulations, operational procedures, and governing documents whenever necessary for organizational growth, sustainability, and development."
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
            Governing Standards
          </span>
          <h1 className="text-4xl md:text-5xl font-bold mt-3 mb-6 leading-tight italic tracking-tight font-display">
            Terms & Conditions
          </h1>
          <p className="text-slate-600 dark:text-slate-300 font-bold max-w-2xl leading-relaxed text-sm">
            Thank you for being part of the Young Engineers Organization (YEO). The following terms and conditions construct the binding operational guidelines for all participants, affiliates, and digital operators in our ecosystem.
          </p>
        </motion.div>

        {/* Informative Note */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-blue-600/5 dark:bg-blue-600/10 border border-blue-500/20 rounded-2xl p-6 mb-12 flex items-start gap-4"
        >
          <ShieldAlert className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-1">
              Important Classification Update
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-semibold">
              Consistent with executive directives, the specific internal organizational rules and regulations for staff (Section A) and trainees (Section B) have been uncoupled from this core administrative document to preserve operational agility. All members should refer to the local operator policies for internal conduct requirements.
            </p>
          </div>
        </motion.div>

        {/* Terms Directory */}
        <div className="space-y-6">
          {termsList.map((term, i) => (
            <motion.div
              key={term.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl transition-all hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono font-bold text-slate-600 dark:text-slate-350 shrink-0">
                  {term.id.toString().padStart(2, '0')}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200">
                    {term.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold text-justify">
                    {term.content}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Footer Statement */}
        <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-800 text-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            YOUNG ENGINEERS ORGANIZATION © 2026 • CENTRAL SECURITY CODES ENABLED
          </p>
        </div>
      </section>
    </div>
  );
}
