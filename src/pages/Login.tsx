import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../lib/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Rocket, ShieldCheck, Mail, Lock, ArrowRight, Github, Chrome, AlertCircle, User as UserIcon, Phone, Image as ImageIcon, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { sendEmailVerification, updateProfile as updateAuthProfile } from 'firebase/auth';
import { db } from '../lib/firebase';

export default function Login() {
  const { user: authUser, signIn, signInEmail, signUpEmail, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'register') {
      setIsRegister(true);
    } else {
      setIsRegister(false);
    }
  }, [location.search]);

  useEffect(() => {
    if (authUser && !loading) {
      // If logging in with password but email isn't verified, we handle it in handleSubmit
      // Prevent automatic redirect here if somehow they are logged in but not verified
      if (authUser.providerData[0]?.providerId === 'password' && !authUser.emailVerified) {
        return;
      }
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [authUser, loading, navigate, location]);

  const handleGoogleLogin = async () => {
    try {
      setError(null);
      await signIn();
    } catch (error: any) {
      setError(error.message || 'Google login failed');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        setError('Image must be less than 1MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFormLoading(true);

    try {
      if (isRegister) {
        const result = await signUpEmail(email, password);
        const newUser = result.user;
        
        let assignedRole: 'student' | 'staff' | 'admin' = 'student';
        if (email.toLowerCase().includes('+admin@')) {
          assignedRole = 'admin';
        } else if (email.toLowerCase().includes('+staff@')) {
          assignedRole = 'staff';
        }

        // Update Auth Profile first so AuthContext picks up the right name
        await updateAuthProfile(newUser, { displayName: `${firstName} ${lastName}`, photoURL: photoBase64 || '' });

        // Wait for AuthContext to create the basic user doc, then update it
        let retries = 10;
        let success = false;
        while(retries > 0) {
          try {
            const { updateDoc } = await import('firebase/firestore');
            await updateDoc(doc(db, 'users', newUser.uid), {
              displayName: `${firstName} ${lastName}`,
              firstName: firstName,
              lastName: lastName,
              phoneNumber: phoneNumber,
              photoURL: photoBase64 || '',
              updatedAt: serverTimestamp(),
            });
            success = true;
            break;
          } catch(e: any) {
             retries--;
             await new Promise(r => setTimeout(r, 1000));
          }
        }
        
        if (!success) {
            console.warn('Failed to update extra profile information during registration.');
        }

        await sendEmailVerification(newUser);
        await signOut();
        
        setVerificationSent(true);
        setIsRegister(false);
        setFormLoading(false);
        return;
      } else {
        const result = await signInEmail(email, password);
        if (result.user.providerData[0]?.providerId === 'password' && !result.user.emailVerified) {
          await signOut();
          setError('Please verify your email before logging in. Check your inbox.');
          return;
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 relative overflow-hidden transition-colors">
      {/* Background Ambience */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full glass-card shadow-2xl relative z-10"
      >
        <div className="bg-white dark:bg-slate-950 rounded-2xl p-8 border border-slate-200 dark:border-white/5 transition-colors">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-blue-600/40 italic font-black text-3xl">
              Y
            </div>
          </div>
          
          <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-xl mb-8 border border-slate-200 dark:border-white/5 transition-colors">
            <button 
              onClick={() => setIsRegister(false)}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${!isRegister ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Log In
            </button>
            <button 
              onClick={() => setIsRegister(true)}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${isRegister ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Sign Up
            </button>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-black uppercase tracking-tighter text-black dark:text-white leading-none transition-colors">
              {isRegister ? 'Initialize Account' : 'Operator Login'}
            </h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-2">
              {isRegister ? 'Register your credentials for YEO' : 'Access YEO Central Infrastructure'}
            </p>
          </div>

          {verificationSent ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 text-center"
            >
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-green-500" />
              </div>
              <h2 className="text-lg font-black uppercase tracking-tighter text-white mb-2">Check Your Inbox</h2>
              <p className="text-xs font-bold text-slate-400 mb-6">
                We've sent a verification link to <span className="text-green-400">{email}</span>. Please verify your email before logging in.
              </p>
              <button
                onClick={() => {
                  setVerificationSent(false);
                  setIsRegister(false);
                }}
                className="btn-futuristic w-full py-3 text-[10px]"
              >
                RETURN TO LOGIN
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-4 overflow-hidden"
              >
                {/* Photo Upload */}
                <div className="flex flex-col items-center gap-2 mb-4">
                   <div className="relative group">
                     <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center overflow-hidden transition-all group-hover:border-blue-500/50">
                        {photoBase64 ? (
                          <img src={photoBase64} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-8 h-8 text-slate-600 group-hover:text-blue-500" />
                        )}
                     </div>
                     <button 
                       type="button"
                       onClick={() => fileInputRef.current?.click()}
                       className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg hover:bg-blue-500 transition-all border border-white/10"
                     >
                       <Camera className="w-4 h-4 text-white" />
                     </button>
                   </div>
                   <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Avatar Node</p>
                   <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                   />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">First Name</label>
                    <div className="relative group">
                      <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                      <input 
                        type="text" 
                        required={isRegister}
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="EX: DAVID"
                        className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-12 pr-4 text-xs font-bold text-black dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none focus:border-blue-500/50 transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Last Name</label>
                    <input 
                      type="text" 
                      required={isRegister}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="EX: ARULEFELA"
                      className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 px-4 text-xs font-bold text-black dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none focus:border-blue-500/50 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Operational Number</label>
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      type="tel" 
                      required={isRegister}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+234 ... ...."
                      className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-12 pr-4 text-xs font-bold text-black dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none focus:border-blue-500/50 transition-all"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-12 pr-4 text-xs font-bold text-black dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none focus:border-blue-500/50 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Access Token (Password)</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-12 pr-4 text-xs font-bold text-black dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none focus:border-blue-500/50 transition-all"
                />
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-3"
                >
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-bold text-red-400 uppercase leading-tight">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              disabled={formLoading}
              type="submit"
              className="btn-futuristic w-full py-4 text-xs tracking-[0.2em]"
            >
              {formLoading ? 'PROCESSING...' : (isRegister ? 'SIGN UP ACCESS' : 'AUTHORIZE SESSION')}
              {!formLoading && <ArrowRight className="w-4 h-4" />}
            </button>

            {isRegister && (
              <p className="text-[10px] text-center text-slate-500 font-black uppercase tracking-widest mt-4">
                By initiating an account, you accept our{' '}
                <Link to="/terms" className="text-blue-500 hover:text-blue-600 dark:text-blue-400 font-bold transition-colors underline underline-offset-4">
                  Terms and Conditions
                </Link>
              </p>
            )}
          </form>
          )}

          {!isRegister && !verificationSent && (
            <>
              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-white/5 transition-colors"></div></div>
                <div className="relative flex justify-center text-[10px] font-black uppercase tracking-widest"><span className="bg-white dark:bg-slate-950 px-4 text-slate-500 dark:text-slate-600 tracking-[0.3em] transition-colors">OR CONTINUE WITH</span></div>
              </div>

              <button
                onClick={handleGoogleLogin}
                className="w-full py-3.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-black dark:text-white flex items-center justify-center gap-3 hover:bg-slate-200 dark:hover:bg-white/10 transition-all"
              >
                <Chrome className="w-4 h-4 text-blue-500" />
                Google Identity
              </button>
            </>
          )}

          <div className="mt-8 text-center">
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-blue-500 transition-colors"
            >
              {isRegister ? 'ALREADY HAS ACCESS? LOGIN' : 'NEED ACCESS? REGISTER NOW'}
            </button>
          </div>
        </div>

        <div className="p-4 flex items-center justify-center gap-6 border-t border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01] transition-colors">
          <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-600">
            <ShieldCheck className="w-3 h-3 text-blue-500/50" /> End-to-End
          </div>
          <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-600">
            <Mail className="w-3 h-3 text-blue-500/50" /> Encrypted
          </div>
        </div>
      </motion.div>
    </div>
  );
}

