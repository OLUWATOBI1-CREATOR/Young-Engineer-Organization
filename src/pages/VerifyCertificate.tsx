import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Search, Award, CheckCircle, XCircle } from 'lucide-react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useSearchParams } from 'react-router-dom';

export default function VerifyCertificate() {
  const [searchParams] = useSearchParams();
  const [certId, setCertId] = useState(searchParams.get('id') || '');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const queryId = searchParams.get('id');
    if (queryId) {
       const trimmedId = queryId.trim();
       setCertId(trimmedId);
       handleVerify(undefined, trimmedId);
    }
  }, [searchParams]);

  const handleVerify = async (e?: React.FormEvent, overrideId?: string) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    const idToVerify = (overrideId || certId || '').trim();
    if (!idToVerify) return;
    
    setLoading(true);
    setResult(null);
    try {
      let foundDoc: any = null;

      // 1. Try public direct document ID read first (extremely fast and 100% public under Firebase rules)
      try {
        const directDocRef = doc(db, 'certificates', idToVerify);
        const directDocSnap = await getDoc(directDocRef);
        if (directDocSnap.exists()) {
           foundDoc = directDocSnap;
        }
      } catch (docErr) {
        console.error("Direct document read failed (probably syntax or network issue):", docErr);
      }

      // 2. Fallback to query by 'credentialId' field if direct doc read didn't return anything
      if (!foundDoc) {
        try {
          const q = query(collection(db, 'certificates'), where('credentialId', '==', idToVerify));
          const snap = await getDocs(q);
          if (!snap.empty) {
            foundDoc = snap.docs[0];
          }
        } catch (queryErr) {
          console.warn("Field query failed (likely unauthenticated list restriction):", queryErr);
        }
      }

      // 3. Fallback to case-insensitive database-wide scan only if user has permissions (e.g. staff/admin)
      if (!foundDoc) {
        try {
          const fallbackQ = query(collection(db, 'certificates'));
          const fallbackSnap = await getDocs(fallbackQ);
          const match = fallbackSnap.docs.find(d => {
             const data = d.data();
             const dbCredId = (data.credentialId || '').trim().toLowerCase();
             const dbDocId = d.id.trim().toLowerCase();
             const target = idToVerify.toLowerCase();
             return dbCredId === target || dbDocId === target;
          });
          if (match) {
             foundDoc = match;
          }
        } catch (fallbackErr) {
          console.warn("Fallback collection scanning restricted or failed:", fallbackErr);
        }
      }

      if (foundDoc) {
        const certData = foundDoc.data();
        let studentName = certData.studentName;
        
        // Resolve linked user profile if missing from certificate document
        if (!studentName && certData.userId) {
          try {
            const userSnap = await getDoc(doc(db, 'users', certData.userId));
            if (userSnap.exists()) {
              const userData = userSnap.data();
              studentName = userData.displayName || `${userData.firstName || ''} ${userData.lastName || ''}`.trim();
            }
          } catch (userErr) {
            console.error("Error resolving user name for certificate:", userErr);
          }
        }
        
        // Final name fallback
        if (!studentName) {
          studentName = certData.studentEmail || 'Valued Graduate';
        }

        // Setup robust issue date from issueDate or createdAt
        let dateResult = 'N/A';
        if (certData.issueDate) {
          dateResult = new Date(certData.issueDate).toLocaleDateString();
        } else if (certData.createdAt) {
          const creationDate = certData.createdAt.toDate ? certData.createdAt.toDate() : new Date(certData.createdAt);
          dateResult = creationDate.toLocaleDateString();
        } else {
          dateResult = new Date().toLocaleDateString();
        }

        setResult({
          valid: true,
          student: studentName,
          course: certData.courseName || 'Professional Program',
          date: dateResult,
          credentialId: certData.credentialId || foundDoc.id
        });
      } else {
        setResult({ valid: false });
      }
    } catch (err) {
      console.error(err);
      setResult({ valid: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-24 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors text-black dark:text-white">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <div className="w-20 h-20 bg-brand-600 rounded-3xl text-white flex items-center justify-center mx-auto mb-8 shadow-xl shadow-brand-100 dark:shadow-brand-900/20">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h1 className="text-5xl font-bold mb-6 italic tracking-tight uppercase">Verification Portal</h1>
          <p className="text-xl text-slate-950 dark:text-slate-100 font-black leading-relaxed font-medium">
            Protecting the integrity of our credentials. Enter a Certificate ID below to verify its authenticity.
          </p>
        </div>

        <div className="max-w-xl mx-auto">
          <form onSubmit={handleVerify} className="relative mb-12">
             <input 
              type="text" 
              value={certId}
              onChange={(e) => setCertId(e.target.value)}
              placeholder="e.g. YEO-2026-XXXX"
              className="w-full px-10 py-6 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-[2rem] shadow-xl focus:outline-none focus:border-brand-500 transition-all font-bold text-lg uppercase tracking-widest placeholder:normal-case placeholder:font-medium placeholder:tracking-normal text-black dark:text-white"
             />
             <button 
              type="submit" 
              disabled={loading || !certId}
              className="absolute right-3 top-3 bottom-3 px-8 bg-brand-600 text-white rounded-[1.5rem] font-bold hover:bg-brand-700 transition-all disabled:bg-slate-200 dark:disabled:bg-slate-700"
             >
               {loading ? 'Verifying...' : <Search className="w-6 h-6" />}
             </button>
          </form>

          <motion.div 
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            className="overflow-hidden"
          >
            {result && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-12 rounded-[3rem] border-2 shadow-2xl transition-colors ${
                  result.valid ? 'bg-white dark:bg-slate-800 border-green-500' : 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30'
                }`}
              >
                {result.valid ? (
                  <div className="text-center">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-8" />
                    <h2 className="text-3xl font-bold text-black dark:text-white mb-6 font-display italic">Authentic Certificate</h2>
                    <div className="space-y-6 text-left bg-slate-50 dark:bg-slate-900/50 p-10 rounded-[2rem] border border-slate-100 dark:border-slate-700/50">
                       <div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-4">
                          <span className="text-xs font-black uppercase tracking-widest text-slate-950 dark:text-slate-100">Student Name</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{result.student}</span>
                       </div>
                       <div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-4">
                          <span className="text-xs font-black uppercase tracking-widest text-slate-950 dark:text-slate-100">Course / Program</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{result.course}</span>
                       </div>
                       <div className="flex justify-between border-b border-slate-200 dark:border-slate-700/50 pb-4">
                          <span className="text-xs font-black uppercase tracking-widest text-slate-950 dark:text-slate-100">Issue Date</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{result.date}</span>
                       </div>
                       <div className="flex justify-between">
                          <span className="text-xs font-black uppercase tracking-widest text-slate-950 dark:text-slate-100">Credential ID</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{result.credentialId}</span>
                       </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <XCircle className="w-16 h-16 text-red-500 mx-auto mb-8" />
                    <h2 className="text-2xl font-bold text-black dark:text-white mb-4">Invalid Certificate ID</h2>
                    <p className="text-red-600/70 dark:text-red-400/70 font-medium italic">
                      The ID provided does not match our records. Please ensure you've entered the ID correctly.
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
