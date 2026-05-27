import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send, Check, MessageCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useLocation } from 'react-router-dom';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Inquiry / Help',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (location.state && location.state.prefilledSubject) {
      const { prefilledSubject } = location.state as { prefilledSubject: string };
      let subjectOption = 'Start a New Project';
      if (prefilledSubject.includes('Training')) {
        subjectOption = 'Training Program Information';
      } else if (prefilledSubject.includes('Consulting')) {
        subjectOption = 'General Inquiry / Help';
      } else {
        subjectOption = 'Hire for Software Services';
      }
      
      setFormData(prev => ({
        ...prev,
        subject: subjectOption,
        message: `I would like to request detailed specifications and initiate a consultation for: ${prefilledSubject.replace('Initiate ', '')}.\n\nPlease provide details on deployment schedules, scaling resources, and next steps.`
      }));
    }
  }, [location.state]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'contracts'), {
        ...formData,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setSubmitted(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'contracts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-24 bg-white dark:bg-slate-900 min-h-screen text-black dark:text-white transition-colors">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-24">
          <h1 className="text-5xl font-bold mb-8 italic font-display">Get in Touch or Start a Project</h1>
          <p className="text-xl text-slate-950 dark:text-slate-100 font-black leading-relaxed">
            Need help, consultation, or want to make a contract for a business project? Reach out to us, and our staff will get back to you immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h2 className="text-3xl font-bold mb-12 uppercase tracking-tight">Contact Information</h2>
            <div className="space-y-12">
              <div className="flex items-start gap-8">
                <div className="w-16 h-16 bg-brand-50 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
                  <Mail className="w-7 h-7" />
                </div>
                <div>
                   <h4 className="text-lg font-bold mb-2">Email Us</h4>
                   <a href="mailto:engineersyoung5@gmail.com" className="text-slate-950 dark:text-slate-100 font-black hover:text-brand-600 transition-colors">
                     engineersyoung5@gmail.com
                   </a>
                </div>
              </div>
              
              <div className="flex items-start gap-8">
                <div className="w-16 h-16 bg-brand-50 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
                  <Phone className="w-7 h-7" />
                </div>
                <div className="flex flex-col gap-2">
                   <h4 className="text-lg font-bold mb-1">Call Us</h4>
                   {[
                     { num: '+220 2254829', raw: '2202254829' },
                     { num: '+220 3495779', raw: '2203495779' },
                     { num: '+220 7802319', raw: '2207802319' },
                     { num: '+220 2313709', raw: '2202313709' }
                   ].map((phone) => (
                     <a key={phone.raw} href={`tel:${phone.raw}`} className="text-slate-950 dark:text-slate-100 font-black hover:text-brand-600 transition-colors flex items-center gap-2">
                       {phone.num}
                     </a>
                   ))}
                </div>
              </div>

              <div className="flex items-start gap-8">
                <div className="w-16 h-16 bg-green-50 dark:bg-green-900/30 rounded-2xl flex items-center justify-center text-green-600 dark:text-green-400 shrink-0">
                  <MessageCircle className="w-7 h-7" />
                </div>
                <div>
                   <h4 className="text-lg font-bold mb-2">WhatsApp Us</h4>
                   <a href="https://wa.me/2202254829" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-green-500/20 active:scale-95">
                     <MessageCircle className="w-4 h-4" /> Message on WhatsApp
                   </a>
                </div>
              </div>

              <div className="flex items-start gap-8">
                <div className="w-16 h-16 bg-brand-50 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
                  <MapPin className="w-7 h-7" />
                </div>
                <div>
                   <h4 className="text-lg font-bold mb-2">Visit Us</h4>
                   <a href="https://ais-dev-edcduril74jqvnnvl225rn-816695371198.europe-west2.run.app" className="text-slate-950 dark:text-slate-100 font-black hover:text-brand-600 transition-colors">
                     Visit our Global Platform
                   </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-12 md:p-16 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-[3rem]"
          >
             {submitted ? (
               <div className="text-center py-10">
                 <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white mx-auto mb-6 shadow-lg shadow-green-200 dark:shadow-none">
                    <Check className="w-10 h-10" />
                 </div>
                 <h3 className="text-2xl font-bold mb-4">Message Sent Successfully!</h3>
                 <p className="text-slate-950 dark:text-slate-100 font-black">Thank you for reaching out. Our staff will review your request and contact you soon.</p>
                 <button onClick={() => setSubmitted(false)} className="btn-secondary mt-8 py-3 px-8">Send Another Request</button>
               </div>
             ) : (
               <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                     <div className="space-y-3">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-950 dark:text-slate-100 font-black ml-2">Full Name</label>
                        <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-8 py-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium text-black dark:text-white" />
                     </div>
                     <div className="space-y-3">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-950 dark:text-slate-100 font-black ml-2">Email Address</label>
                        <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-8 py-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium text-black dark:text-white" />
                     </div>
                  </div>
                  
                  <div className="space-y-3">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-950 dark:text-slate-100 font-black ml-2">Subject / Request Type</label>
                     <select value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} className="w-full px-8 py-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium appearance-none text-black dark:text-white">
                        <option>General Inquiry / Help</option>
                        <option>Start a New Project</option>
                        <option>Hire for Software Services</option>
                        <option>Training Program Information</option>
                     </select>
                  </div>

                  <div className="space-y-3">
                     <label className="text-xs font-bold uppercase tracking-widest text-slate-950 dark:text-slate-100 font-black ml-2">Your Message / Project Details</label>
                     <textarea required value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} rows={6} className="w-full px-8 py-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-medium resize-none text-black dark:text-white"></textarea>
                  </div>

                  <button disabled={loading} className="w-full btn-primary py-5 justify-center text-lg disabled:opacity-50">
                    {loading ? 'Sending...' : <><Send className="w-5 h-5 mr-2" /> Send Request</>}
                  </button>
               </form>
             )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
