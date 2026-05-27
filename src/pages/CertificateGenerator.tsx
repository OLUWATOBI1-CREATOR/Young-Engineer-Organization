import React, { useRef, useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Download, Share2, Award, ArrowLeft, Maximize2, Minimize2, Printer, Check, ShieldCheck, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// --- STUNNING INLINE SVG ELEMENTS (CORS-Safe, High Resolution, Fast Load) ---

const OrganizationLogo = () => (
  <div className="flex items-center gap-4">
    <svg viewBox="20 20 160 160" width="64" height="64" className="w-16 h-16 select-none" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* High-Fidelity Official YE Monogram */}
      {/* 1. Left slanted arm + notched stem */}
      <polygon 
        points="60,40 92,40 116,92 116,160 104,160 104,142 92,142 92,92" 
        fill="#0f172a" 
      />
      {/* 2. Upper right slanted arm */}
      <polygon 
        points="126,40 158,40 144,68 116,68 116,60" 
        fill="#0f172a" 
      />
      {/* 3. Top E bar */}
      <polygon 
        points="116,68 158,68 158,86 116,86" 
        fill="#0f172a" 
      />
      {/* 4. Diagonal segment in top gap */}
      <polygon 
        points="119,86 132,86 122,100 116,100" 
        fill="#0f172a" 
      />
      {/* 5. Middle E bar */}
      <polygon 
        points="116,100 152,100 152,118 116,118" 
        fill="#0f172a" 
      />
      {/* 6. Bottom E bar */}
      <polygon 
        points="116,134 158,134 158,152 116,152" 
        fill="#0f172a" 
      />
    </svg>
    <div>
      <h2 className="font-bold text-lg uppercase tracking-widest text-[#0f172a] font-serif leading-none">Young Engineers Organization</h2>
      <p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#b45309] mt-1 font-sans">Academy of Engineering and Technology Excellence</p>
    </div>
  </div>
);

const GoldSecuritySeal = () => (
  <div className="absolute top-12 right-12 flex flex-col items-center">
    <div className="relative w-24 h-24 flex items-center justify-center">
      {/* Hanging Medallion Silk Ribbons */}
      <svg width="80" height="96" className="absolute top-10 w-20 h-24 select-none" viewBox="0 0 60 80">
        {/* Navy ribbon */}
        <polygon points="12,0 24,75 14,75" fill="#1e3b8b" className="opacity-90" />
        {/* Gold ribbon */}
        <polygon points="48,0 36,75 46,75" fill="#d97706" className="opacity-90" />
        <polygon points="30,0 30,65 18,65" fill="#f59e0b" className="opacity-70" />
      </svg>
      
      {/* Medallion Ribbon Overlay Gold Trim */}
      <svg width="80" height="80" viewBox="0 0 100 100" className="w-20 h-20 drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)] select-none">
        <defs>
          <linearGradient id="seal-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="30%" stopColor="#fbbf24" />
            <stop offset="70%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
        
        {/* Seal border teeth */}
        {[...Array(36)].map((_, i) => (
          <polygon
            key={i}
            points="50,6 47,16 53,16"
            fill="url(#seal-gold)"
            transform={`rotate(${i * 10} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="36" fill="url(#seal-gold)" stroke="#78350f" strokeWidth="0.5" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="#ffffff" strokeWidth="1" strokeDasharray="3 1" opacity="0.6" />
        
        {/* Crest details */}
        <polygon points="50,32 53,42 63,42 55,48 58,58 50,52 42,58 45,48 37,42 47,42" fill="#ffffff" opacity="0.95" />
        <circle cx="50" cy="50" r="22" fill="none" stroke="#ffffff" strokeWidth="0.5" opacity="0.4" />
        <path d="M 33,50 A 17,17 0 1 1 67,50" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.7" />
      </svg>
    </div>
  </div>
);

const GoldCornerGuilloche = ({ className }: { className: string }) => (
  <svg width="96" height="96" viewBox="0 0 120 120" className={`absolute w-24 h-24 text-amber-600/20 select-none ${className}`}>
    {/* Intertwined classical geometric patterns */}
    <path d="M10,10 L10,80 C10,40 40,10 80,10 L10,10 Z" fill="none" stroke="currentColor" strokeWidth="1" />
    <path d="M15,15 L15,70 C15,35 35,15 70,15 L15,15 Z" fill="none" stroke="currentColor" strokeWidth="0.75" />
    <path d="M20,20 L20,60 C20,30 30,20 60,20 L20,20 Z" fill="none" stroke="currentColor" strokeWidth="0.5" />
    
    <path d="M5,5 L115,5 L115,115 L5,115 Z" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
    <circle cx="15" cy="15" r="4" fill="none" stroke="currentColor" strokeWidth="1" />
    <circle cx="15" cy="15" r="1.5" fill="currentColor" />
  </svg>
);

const PresidentSignature = () => (
  <svg width="192" height="64" viewBox="0 0 200 80" className="w-48 h-16 absolute bottom-1.5 left-1/2 -translate-x-1/2 select-none pointer-events-none" style={{ filter: 'drop-shadow(1px 2px 2px rgba(30,58,138,0.2))' }}>
    {/* Flowing, beautiful custom executive handwriting representing David Arulefela */}
    <path 
      d="M25,48 C38,44 42,12 32,22 C24,30 48,64 68,34 C76,18 90,44 102,32 C114,20 118,36 132,28 C142,22 150,46 168,40 M18,52 L182,46 M125,56 C145,56 160,58 178,54" 
      fill="none" 
      stroke="#1e3a8a" 
      strokeWidth="2.75" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);

const VPSignature = () => (
  <svg width="192" height="64" viewBox="0 0 200 80" className="w-48 h-16 absolute bottom-1.5 left-1/2 -translate-x-1/2 select-none pointer-events-none" style={{ filter: 'drop-shadow(1px 2px 2px rgba(37,99,235,0.2))' }}>
    {/* Dynamic, clean cursive layout starting with loop 'L' representing Lamin Cham */}
    <path 
      d="M35,38 C22,14 14,68 38,58 C58,48 68,22 62,38 C56,54 88,32 98,28 C108,24 114,46 122,42 C130,38 138,22 148,32 C158,42 162,18 178,38 M22,62 C58,58 112,54 188,50" 
      fill="none" 
      stroke="#2563eb" 
      strokeWidth="2.75" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);

const ClassicCertificateBox = ({ children }: { children: React.ReactNode }) => (
  <div className="relative max-w-2xl mx-auto w-[680px] h-[145px] flex items-center justify-center px-10 py-3 mb-2 mt-1">
    {/* Absolute SVG Frame */}
    <svg width="680" height="145" className="absolute inset-0 w-full h-full text-blue-900 select-none pointer-events-none" viewBox="0 0 680 145" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer step-indented double border line */}
      <path 
        d="M 35,10 L 645,10 L 645,22 L 657,22 L 657,34 L 670,34 L 670,111 L 657,111 L 657,123 L 645,123 L 645,135 L 35,135 L 35,123 L 23,123 L 23,111 L 10,111 L 10,34 L 23,34 L 23,22 L 35,22 Z" 
        stroke="#0c426e" 
        strokeWidth="1.2" 
        fill="none" 
      />
      
      {/* Inner parallel path with a gap, but thicker styled line */}
      <path 
        d="M 39,14 L 641,14 L 641,26 L 653,26 L 653,38 L 666,38 L 666,107 L 653,107 L 653,119 L 641,119 L 641,131 L 39,131 L 39,119 L 27,119 L 27,107 L 14,107 L 14,38 L 27,38 L 27,26 L 39,26 Z" 
        stroke="#0c426e" 
        strokeWidth="2.5" 
        fill="none" 
      />
      
      {/* Inner micro gold-accent border */}
      <path 
        d="M 42,17 L 638,17 L 638,29 L 650,29 L 650,41 L 663,41 L 663,104 L 650,104 L 650,116 L 638,116 L 638,128 L 42,128 L 42,116 L 30,116 L 30,104 L 17,104 L 17,41 L 30,41 L 30,29 L 42,29 Z" 
        stroke="#f59e0b" 
        strokeWidth="0.65" 
        fill="none" 
        opacity="0.8"
      />

      {/* Classical gold floral crest at the top center */}
      <g transform="translate(340, 14) scale(0.85)" className="fill-current text-amber-500">
         <path d="M0, -10 C3, -10 4, 0 0, 10 C-4, 0 -3, -10 0, -10 Z" />
         <path d="M0, 0 C10, -3 15, 6 22, 5 C15, 12 8, 5 0, 0 Z" />
         <path d="M0, 0 C-10, -3 -15, 6 -22, 5 C-15, 12 -8, 5 0, 0 Z" />
         <path d="M-30, 5 C-18, 5 -12, -2 -5, 2 C-10, 8 -18, 10 -30, 5 Z" stroke="currentColor" strokeWidth="0.5" fill="none" />
         <path d="M30, 5 C18, 5 12, -2 5, 2 C10, 8 18, 10 30, 5 Z" stroke="currentColor" strokeWidth="0.5" fill="none" />
         <circle cx="0" cy="0" r="2.5" fill="#d97706" />
         <circle cx="10" cy="-3" r="1.5" fill="#d97706" />
         <circle cx="-10" cy="-3" r="1.5" fill="#d97706" />
      </g>
      
      {/* Classical gold floral crest at the bottom center */}
      <g transform="translate(340, 131) scale(0.85) rotate(180)" className="fill-current text-amber-500">
         <path d="M0, -10 C3, -10 4, 0 0, 10 C-4, 0 -3, -10 0, -10 Z" />
         <path d="M0, 0 C10, -3 15, 6 22, 5 C15, 12 8, 5 0, 0 Z" />
         <path d="M0, 0 C-10, -3 -15, 6 -22, 5 C-15, 12 -8, 5 0, 0 Z" />
         <path d="M-30, 5 C-18, 5 -12, -2 -5, 2 C-10, 8 -18, 10 -30, 5 Z" stroke="currentColor" strokeWidth="0.5" fill="none" />
         <path d="M30, 5 C18, 5 12, -2 5, 2 C10, 8 18, 10 30, 5 Z" stroke="currentColor" strokeWidth="0.5" fill="none" />
         <circle cx="0" cy="0" r="2.5" fill="#d97706" />
         <circle cx="10" cy="-3" r="1.5" fill="#d97706" />
         <circle cx="-10" cy="-3" r="1.5" fill="#d97706" />
      </g>
    </svg>
    
    <div className="relative z-10 text-center px-6">
      {children}
    </div>
  </div>
);

export default function CertificateGenerator() {
  const { id } = useParams();
  const [certificate, setCertificate] = useState<any>(null);
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const certRef = useRef<HTMLDivElement>(null);
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [downloadingImage, setDownloadingImage] = useState(false);
  
  // Immersive Zoom & Lightbox Full Screen State
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [shareSuccess, setShareSuccess] = useState(false);

  const getStudentName = () => {
    if (!certificate) return 'Valued Graduate';
    return (certificate.studentName || studentProfile?.displayName || `${studentProfile?.firstName || ''} ${studentProfile?.lastName || ''}`.trim() || 'Valued Graduate');
  };

  useEffect(() => {
    async function fetchCert() {
      if (!id) return;
      try {
        let certDoc: any = null;
        
        // 1. Try direct lookup by document ID
        const docRef = doc(db, 'certificates', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          certDoc = { id: docSnap.id, ...docSnap.data() };
        } else {
          // 2. Fallback: Lookup by credentialId
          const fallbackQ = query(
            collection(db, 'certificates'),
            where('credentialId', '==', id)
          );
          const fallbackSnap = await getDocs(fallbackQ);
          if (!fallbackSnap.empty) {
            certDoc = { id: fallbackSnap.docs[0].id, ...fallbackSnap.docs[0].data() };
          }
        }

        if (certDoc) {
          setCertificate(certDoc);
          
          // Fetch student profile if userId exists, for robust fallback resolution
          if (certDoc.userId) {
            const userRef = doc(db, 'users', certDoc.userId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
              setStudentProfile(userSnap.data());
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchCert();
  }, [id]);

  // Handle escape key to exit full screen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Recalculate zoom scale to fit the viewport perfectly in Full Screen mode
  useEffect(() => {
    if (!isFullScreen) {
      setZoomScale(1);
      return;
    }
    
    const handleResize = () => {
      const widthMargin = window.innerWidth * 0.92;
      const heightMargin = window.innerHeight * 0.82;
      
      const scaleWidth = widthMargin / 1056;
      const scaleHeight = heightMargin / 816;
      
      // Auto-fit perfectly with proportional aspect ratio bounds
      setZoomScale(Math.min(scaleWidth, scaleHeight, 1.4));
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isFullScreen]);

  const handleDownloadPDF = async () => {
    if (!certRef.current) return;
    setDownloadingPDF(true);
    const element = certRef.current;
    
    try {
      // Use the standard html2canvas 'onclone' callback to safely prepare the offscreen DOM
      const canvas = await html2canvas(element, { 
        scale: 3, 
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          const clonedElement = clonedDoc.getElementById('certificate-card') as HTMLElement;
          if (clonedElement) {
            clonedElement.style.transform = 'none';
            clonedElement.style.transition = 'none';
            clonedElement.style.width = '1056px';
            clonedElement.style.height = '816px';
            clonedElement.style.position = 'relative';
          }
        }
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Compute high fidelity proportional fitting to prevent page overflowing
      const canvasRatio = canvas.width / canvas.height;
      const pdfRatio = pdfWidth / pdfHeight;
      
      let finalW = pdfWidth;
      let finalH = pdfHeight;
      let xOffset = 0;
      let yOffset = 0;
      
      if (canvasRatio > pdfRatio) {
        finalW = pdfWidth;
        finalH = pdfWidth / canvasRatio;
        yOffset = (pdfHeight - finalH) / 2;
      } else {
        finalH = pdfHeight;
        finalW = pdfHeight * canvasRatio;
        xOffset = (pdfWidth - finalW) / 2;
      }
      
      pdf.addImage(imgData, 'PNG', xOffset, yOffset, finalW, finalH, undefined, 'FAST');
      pdf.save(`Certificate_${getStudentName().replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handleDownloadImage = async () => {
    if (!certRef.current) return;
    setDownloadingImage(true);
    const element = certRef.current;
    
    try {
      const canvas = await html2canvas(element, { 
        scale: 3, 
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          const clonedElement = clonedDoc.getElementById('certificate-card') as HTMLElement;
          if (clonedElement) {
            clonedElement.style.transform = 'none';
            clonedElement.style.transition = 'none';
            clonedElement.style.width = '1056px';
            clonedElement.style.height = '816px';
            clonedElement.style.position = 'relative';
          }
        }
      });
      const link = document.createElement('a');
      link.download = `Certificate_${getStudentName().replace(/\s+/g, '_')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error("Image generation failed:", err);
    } finally {
      setDownloadingImage(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/certificate/${id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${getStudentName()}'s Certificate of Completion`,
          text: `Verify certificate for ${getStudentName()} in ${certificate?.courseName || 'Professional Program'}`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 2500);
      }
    } catch (err) {
      console.error("Sharing failed:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-12 h-12 border-4 border-brand-600 border-t-transparent flex items-center justify-center rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-mono tracking-wider text-xs uppercase">Loading Academic Records...</p>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col bg-slate-50 dark:bg-slate-950 px-4">
         <div className="glass-card max-w-md w-full p-8 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400 rounded-full flex items-center justify-center mb-6">
               <Award className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold mb-3 font-serif">Certificate Not Found</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              The verification system cannot locate a certificate matching the ID <code className="bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded text-xs text-slate-800 dark:text-slate-300 font-mono">{id}</code>. Please confirm your URL path.
            </p>
            <Link to="/dashboard" className="px-6 py-2.5 bg-brand-600 text-white font-bold rounded-xl shadow-lg hover:bg-brand-700 transition-all text-sm">
              Return to Dashboard
            </Link>
         </div>
      </div>
    );
  }

  return (
    <div className={isFullScreen 
      ? "fixed inset-0 z-50 overflow-hidden bg-slate-950/98 flex flex-col items-center justify-between p-4 md:p-6 transition-all" 
      : "py-12 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-300"
    }>
       <div className={isFullScreen ? "w-full flex-grow flex flex-col justify-between" : "container mx-auto px-4"}>
          
          {/* Action Header bar */}
          <div className={`mb-8 flex flex-col md:flex-row gap-4 items-center justify-between max-w-5xl mx-auto w-full ${isFullScreen ? 'bg-slate-900/40 p-3 rounded-2xl border border-white/5 shadow-xl text-white backdrop-blur' : ''}`}>
             <div className="flex items-center gap-3">
               {!isFullScreen && (
                 <Link to="/dashboard" className="p-3 bg-white dark:bg-slate-800 text-slate-500 hover:text-brand-600 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all shadow-sm">
                   <ArrowLeft className="w-5 h-5" />
                 </Link>
               )}
               <div className="text-left">
                  <h1 className={`font-bold font-serif leading-none ${isFullScreen ? 'text-lg text-white' : 'text-2xl text-slate-800 dark:text-slate-100'}`}>
                    {isFullScreen ? 'Review Mode' : 'Academic Credentials'}
                  </h1>
                  <p className="text-[10px] uppercase font-mono tracking-widest text-[#d97706] mt-1 flex items-center gap-1">
                     <ShieldCheck className="w-3.5 h-3.5" /> Direct Database Verified Page
                  </p>
               </div>
             </div>
             
             {/* Toolbar Controls */}
             <div className="flex flex-wrap gap-2.5 justify-center md:justify-end">
                {isFullScreen && (
                  <div className="flex items-center gap-1.5 bg-slate-800/60 rounded-xl px-2.5 py-1.5 border border-white/5 mr-2">
                     <button 
                       onClick={() => setZoomScale(p => Math.max(0.6, p - 0.1))} 
                       title="Zoom Out"
                       className="p-1 hover:bg-white/10 rounded text-slate-300 hover:text-white transition-colors"
                     >
                       <ZoomOut className="w-4 h-4" />
                     </button>
                     <span className="text-xs font-mono font-bold w-12 text-center text-slate-400">
                        {Math.round(zoomScale * 100)}%
                     </span>
                     <button 
                       onClick={() => setZoomScale(p => Math.min(1.5, p + 0.1))} 
                       title="Zoom In"
                       className="p-1 hover:bg-white/10 rounded text-slate-300 hover:text-white transition-colors"
                     >
                       <ZoomIn className="w-4 h-4" />
                     </button>
                     <button 
                       onClick={() => {
                          const widthMargin = window.innerWidth * 0.92;
                          const heightMargin = window.innerHeight * 0.82;
                          setZoomScale(Math.min(widthMargin/1056, heightMargin/816, 1.4));
                       }} 
                       title="Reset Fitting"
                       className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors"
                     >
                       <RefreshCw className="w-3 h-3" />
                     </button>
                  </div>
                )}

                <button 
                  onClick={handlePrint}
                  className={`px-4 py-2.5 font-bold rounded-[1.25rem] text-sm flex items-center gap-2 transition-all ${
                    isFullScreen 
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 shadow-sm border border-slate-700' 
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-500 shadow-sm'
                  }`}
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                
                <button 
                  onClick={handleShare}
                  className={`px-4 py-2.5 font-bold rounded-[1.25rem] text-sm flex items-center gap-2 transition-all ${
                    isFullScreen 
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 shadow-sm border border-slate-700' 
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-500 shadow-sm'
                  }`}
                >
                  {shareSuccess ? <Check className="w-4 h-4 text-green-500" /> : <Share2 className="w-4 h-4" />}
                  {shareSuccess ? 'Copied' : 'Share Link'}
                </button>

                <button 
                  onClick={handleDownloadImage}
                  disabled={downloadingImage}
                  className={`px-4 py-2.5 font-bold rounded-[1.25rem] text-sm flex items-center gap-2 transition-all disabled:opacity-50 ${
                    isFullScreen 
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700' 
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-500 shadow-sm'
                  }`}
                >
                  <Download className="w-4 h-4 text-[#d97706]" />
                  {downloadingImage ? 'Generating...' : 'Save Image'}
                </button>

                <button 
                  onClick={handleDownloadPDF}
                  disabled={downloadingPDF}
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-[1.25rem] shadow-md hover:shadow-brand-600/10 flex items-center gap-2 transition-all disabled:opacity-50 text-sm"
                >
                  <Award className="w-4 h-4 text-amber-300" />
                  {downloadingPDF ? 'Compiling PDF...' : 'Download PDF'}
                </button>

                <button 
                  onClick={() => setIsFullScreen(!isFullScreen)}
                  className={`p-2.5 rounded-[1.25rem] flex items-center justify-center transition-all ${
                    isFullScreen 
                      ? 'bg-[#b45309] hover:bg-[#92400e] text-white shadow-md' 
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300'
                  }`}
                  title={isFullScreen ? "Exit Full Screen" : "Explore Full Screen"}
                >
                  {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
             </div>
          </div>

          {/* Certificate Stage Area */}
          <div className={`flex justify-center items-center overflow-auto pb-12 flex-grow ${isFullScreen ? 'h-full px-4' : 'px-2'}`}>
            {/* The Certificate Template */}
            <div 
              ref={certRef}
              id="certificate-card"
              className="bg-white w-[1056px] h-[816px] relative overflow-hidden flex-shrink-0 shadow-2xl printable-certificate text-slate-800 rounded-lg select-all border border-slate-100"
              style={{
                background: 'radial-gradient(circle, #ffffff 60%, #fbfbfc 100%)',
                transform: isFullScreen ? `scale(${zoomScale})` : 'none',
                transformOrigin: 'center center',
                transition: 'transform 0.15s ease-out'
              }}
            >
              {/* Gold & Navy outer decorative boundaries */}
              <div className="absolute top-0 left-0 w-full h-5 bg-[#0f172a]"></div>
              <div className="absolute bottom-0 left-0 w-full h-5 bg-[#0f172a]"></div>
              <div className="absolute top-5 left-0 w-full h-1 bg-[#fbbf24]"></div>
              <div className="absolute bottom-5 left-0 w-full h-1 bg-[#fbbf24]"></div>

              <div className="absolute top-0 left-0 w-5 h-full bg-[#0f172a]"></div>
              <div className="absolute top-0 right-0 w-5 h-full bg-[#0f172a]"></div>
              <div className="absolute top-0 left-5 w-1 h-full bg-[#fbbf24]"></div>
              <div className="absolute top-0 right-5 w-1 h-full bg-[#fbbf24]"></div>
              
              {/* Fine corner Guilloché designs */}
              <GoldCornerGuilloche className="left-8 top-8" />
              <GoldCornerGuilloche className="right-8 top-8 rotate-90" />
              <GoldCornerGuilloche className="left-8 bottom-8 -rotate-90" />
              <GoldCornerGuilloche className="right-8 bottom-8 rotate-180" />

              {/* Security Seal Component in background frame */}
              <GoldSecuritySeal />

              {/* Elegant dual-lined border bounds */}
              <div className="absolute top-9 left-9 bottom-9 right-9 border border-amber-500/30 p-1">
                 <div className="border-[4px] border-amber-500/10 w-full h-full pt-8 pb-5 px-10 flex flex-col justify-between relative bg-white/95 backdrop-blur-sm z-10 rounded">
                    
                    {/* Header: Organization dynamic logo */}
                    <div className="flex justify-between items-start">
                       <OrganizationLogo />
                       <div className="text-right mr-32 mt-2">
                          <p className="text-[10px] font-mono font-bold tracking-[0.15em] text-slate-400">CREDENTIAL ID</p>
                          <p className="font-mono text-xs font-bold text-slate-800">{certificate.credentialId || id?.substring(0, 16).toUpperCase()}</p>
                       </div>
                    </div>

                    {/* Main Core Certificate Content */}
                    <div className="text-center my-1 relative z-10">
                       <p className="text-xs font-mono font-black tracking-[0.4em] text-amber-600 uppercase mb-3">Young Engineers Organization</p>
                       <h1 className="text-4xl tracking-normal text-[#0c426e] font-serif mb-3.5 italic font-bold">Certificate of Completion</h1>
                       
                       <p className="text-sm text-slate-500 uppercase tracking-[0.25em] font-medium mb-3">This is proudly and formally conferred to</p>
                       
                       <div className="mb-3">
                          <h2 className="text-[38px] font-extrabold text-[#082a4a] border-b-[2px] border-[#b91c1c] inline-block px-12 pb-1.5 font-serif drop-shadow-sm">
                            {getStudentName()}
                          </h2>
                       </div>
                       
                       <p className="text-xs text-slate-500 font-medium tracking-wide mb-1.5">has successfully satisfied all curricula and examination modules prescribed for the program</p>
                       <h3 className="text-2.5xl font-extrabold font-serif text-[#1e40af] tracking-wide mb-2">{certificate.courseName || 'Professional Program'}</h3>
                       
                       <ClassicCertificateBox>
                          <p className="text-[13px] text-slate-700 max-w-xl mx-auto leading-relaxed font-sans font-medium tracking-wide">
                            Exhibiting exceptional technical proficiency, innovative problem-solving abilities, and a strong commitment to excellence in engineering and technology. Your dedication, discipline, and pursuit of knowledge reflect the true spirit of a Young Engineer.
                          </p>
                       </ClassicCertificateBox>
                       
                       <p className="text-[10px] font-semibold text-slate-500 font-mono tracking-wider bg-slate-100/50 dark:bg-slate-900/50 inline-block px-4 py-1.5 rounded-full border border-slate-200/50 mt-1">
                          CONFERRED ON: {
                            certificate.issueDate 
                              ? new Date(certificate.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) 
                              : (certificate.createdAt 
                                  ? (certificate.createdAt.toDate ? certificate.createdAt.toDate() : new Date(certificate.createdAt)).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) 
                                  : new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
                                )
                          }
                        </p>
                    </div>

                    {/* Footer / High Quality Signatures block */}
                    <div className="grid grid-cols-3 items-end pt-4 border-t border-slate-100">
                       
                       {/* Left: President Signature */}
                       <div className="text-center relative flex flex-col items-center">
                          <div className="w-44 border-b-2 border-slate-800/80 mb-2 h-16 relative">
                             <PresidentSignature />
                          </div>
                          <p className="text-xs font-bold uppercase tracking-widest text-[#082a4a] leading-tight">David Arulefela</p>
                          <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mt-0.5">President</p>
                       </div>

                       {/* Middle: Live QR Verification */}
                       <div className="flex flex-col items-center justify-center">
                          <div className="p-1.5 border-2 border-slate-200/50 rounded-xl mb-2 bg-white shadow-md">
                             <QRCodeSVG value={`${window.location.origin}/verify?id=${certificate.credentialId || certificate.id}`} size={64} level="H" fgColor="#0c426e" />
                          </div>
                          <p className="text-[8px] uppercase font-bold text-slate-400 tracking-[0.1em] text-center whitespace-nowrap leading-tight">
                            Verify online trace secure token
                          </p>
                       </div>

                       {/* Right: Vice President Signature */}
                       <div className="text-center relative flex flex-col items-center">
                          <div className="w-44 border-b-2 border-slate-800/80 mb-2 h-16 relative">
                             <VPSignature />
                          </div>
                          <p className="text-xs font-bold uppercase tracking-widest text-[#082a4a] leading-tight">Lamin Cham</p>
                          <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mt-0.5">Vice President</p>
                       </div>
                       
                    </div>
                    
                 </div>
              </div>
            </div>
          </div>
          
          {/* Printable Support Helper Styling */}
          <style>{`
            @media print {
              body * {
                visibility: hidden;
              }
              .printable-certificate, .printable-certificate * {
                visibility: visible;
              }
              .printable-certificate {
                position: fixed;
                left: 0;
                top: 0;
                width: 297mm;
                height: 210mm;
                transform: none !important;
                box-shadow: none !important;
                border: none !important;
                margin: 0;
                padding: 0;
                page-break-after: avoid;
              }
            }
          `}</style>
          
       </div>
    </div>
  );
}
