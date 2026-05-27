import React from 'react';
import { motion } from 'motion/react';
import { KeyRound, ShieldCheck, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PrivacyPolicy() {
  const purposes = [
    "Training administration",
    "Organizational communication",
    "Certification",
    "Project management",
    "Research",
    "Evaluation",
    "Operational activities",
    "Institutional development"
  ];

  const exceptions = [
    "Officially authorized",
    "Legally required",
    "Necessary for legitimate organizational operations"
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
            Data Transmission Charter
          </span>
          <h1 className="text-4xl md:text-5xl font-bold mt-3 mb-6 leading-tight italic tracking-tight font-display">
            Privacy Policy
          </h1>
          <p className="text-slate-600 dark:text-slate-300 font-bold max-w-2xl leading-relaxed text-sm">
            Learn how the Young Engineers Organization (YEO) values, respects, secures, and handles personal and organizational data across all cloud and local platforms.
          </p>
        </motion.div>

        {/* Core Policy Points */}
        <div className="space-y-8">
          {/* Section 1: Core Value */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
          >
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              1. Respect for Privacy and Confidentiality
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold text-justify">
              The Young Engineers Organization values and respects the privacy, confidentiality, and security of all staff, trainees, partners, supporters, and affiliated participants. All personal and organizational information shall be handled responsibly, professionally, and confidentially.
            </p>
          </motion.div>

          {/* Section 2: Collection & Authorized Use */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
          >
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-3">
              2. Authorized Data Collection & Utilization
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold mb-4">
              The Organization may collect and maintain authorized information exclusively for:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {purposes.map((purpose, index) => (
                <div key={index} className="flex items-center gap-2.5 px-4 py-2 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                  {purpose}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Section 3: Non-disclosure Policy & Exceptions */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
          >
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-3">
              3. Strictly Guarded Disclosure
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold mb-4 text-justify">
              The Organization shall not knowingly disclose confidential information to unauthorized individuals or third parties except where:
            </p>
            <div className="space-y-2">
              {exceptions.map((exc, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-mono font-bold shrink-0">{index + 1}</span>
                  <span className="mt-0.5">{exc}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Section 4: System Responsibility */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
          >
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-3 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-blue-500" />
              4. Responsible & Lawful Usage
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold text-justify">
              All users, trainees, and staff members are expected to use organizational systems, digital platforms, software resources, and technological tools responsibly, ethically, and lawfully.
            </p>
          </motion.div>

          {/* Section 5: Amendments */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
          >
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-3">
              5. Authority of Reconstitution
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold text-justify">
              The Organization reserves the authority to improve, revise, or update this Privacy Policy whenever necessary.
            </p>
          </motion.div>
        </div>

        {/* Footer Statement */}
        <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-800 text-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            YOUNG ENGINEERS ORGANIZATION © 2026 • PRIVACY PROTOCOLS ENFORCED
          </p>
        </div>
      </section>
    </div>
  );
}
