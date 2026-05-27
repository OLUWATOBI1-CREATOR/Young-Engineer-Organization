import React from 'react';
import { motion } from 'motion/react';
import { HeartHandshake, ShieldAlert, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Support() {
  const supportOfferings = [
    "Technical assistance",
    "Training support",
    "Academic guidance",
    "Project supervision",
    "Engineering assistance",
    "Software development support",
    "Digital learning resources",
    "Administrative assistance"
  ];

  const limitations = [
    "Misconduct",
    "Abuse",
    "Violation of organizational policies",
    "Unethical conduct",
    "Misuse of organizational resources"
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
            Assistance & Mentorship Charter
          </span>
          <h1 className="text-4xl md:text-5xl font-bold mt-3 mb-6 leading-tight italic tracking-tight font-display">
            Support & Assistance Policy
          </h1>
          <p className="text-slate-600 dark:text-slate-300 font-bold max-w-2xl leading-relaxed text-sm">
            Read details about how the Young Engineers Organization (YEO) commits to providing guidance, project assistance, and technical development pathways for staff and trainees.
          </p>
        </motion.div>

        {/* Core Policy Sections */}
        <div className="space-y-8">
          {/* Commitment Message */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex gap-4 items-start"
          >
            <HeartHandshake className="w-6 h-6 text-blue-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-2">
                Core Commitment
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold text-justify">
                The Young Engineers Organization is committed to providing professional support, guidance, assistance, and technical development opportunities to all authorized staff and trainees. All requests for support shall be handled professionally, respectfully, and within the operational capacity of the Organization.
              </p>
            </div>
          </motion.div>

          {/* Offerings Grid */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
          >
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-4">
              Authorized Support Services
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {supportOfferings.map((offering, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                  <span>{offering}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Social values */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
          >
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-2">
              Collaborative Values
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold text-justify">
              The Organization encourages teamwork, collaboration, innovation, mentorship, and mutual professional respect among all participants.
            </p>
          </motion.div>

          {/* Security & Limitations */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
          >
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-3 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              Limitations & Suspension of Assistive Services
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold mb-4 text-justify">
              Support services may be limited, suspended, or withdrawn in cases involving:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {limitations.map((lim, index) => (
                <div key={index} className="flex items-center gap-2.5 px-4 py-2 bg-red-500/5 border border-red-500/10 rounded-xl text-xs font-bold text-red-600 dark:text-red-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                  {lim}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Final Authority */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"
          >
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-850 dark:text-slate-200 mb-2">
              Administrative Command
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-semibold text-justify">
              The Executive Council retains final authority concerning organizational support operations, policies, and administrative decisions.
            </p>
          </motion.div>
        </div>

        {/* Footer Statement */}
        <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-800 text-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            YOUNG ENGINEERS ORGANIZATION © 2026 • OPERATIONAL SUPPORT SYSTEMS ONLINE
          </p>
        </div>
      </section>
    </div>
  );
}
