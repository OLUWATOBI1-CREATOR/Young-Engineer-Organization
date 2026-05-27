import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { Menu, X, Rocket, User, LogOut, Shield, LayoutDashboard, BookOpen, HardHat, FileText, Users, Search, Briefcase, Trophy, Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from './ThemeProvider';

function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const LogoYE = ({ className = "w-10 h-10" }: { className?: string }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <>
      <img 
        src="/logo.png" 
        alt="Young Engineers Organization Logo" 
        className={`${className} object-contain cursor-pointer`} 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsFullscreen(true);
        }}
      />
      <AnimatePresence>
        {isFullscreen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-black/90 flex items-center justify-center p-8 backdrop-blur-sm cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsFullscreen(false);
            }}
          >
            <motion.img 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              src="/logo.png" 
              alt="Young Engineers Organization Logo Fullscreen" 
              className="max-w-full max-h-full object-contain drop-shadow-2xl"
            />
            <button 
              className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsFullscreen(false);
              }}
            >
              <X className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export function Sidebar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Training', path: '/courses', icon: BookOpen },
    { name: 'Services', path: '/services', icon: HardHat },
    { name: 'Projects', path: '/portfolio', icon: Rocket },
    { name: 'Project Support', path: '/project-request', icon: Briefcase },
    { name: 'Verification', path: '/verify', icon: FileText },
    { name: 'Community', path: '/community', icon: Users },
  ];

  return (
    <aside id="main-navigation-sidebar" className="hidden lg:flex w-64 bg-slate-50 dark:bg-slate-950 text-black dark:text-white flex-col border-r border-slate-200 dark:border-white/5 h-full relative z-50 flex-shrink-0 overflow-hidden">
      <div className="p-8">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-12 h-12 flex items-center justify-center text-black dark:text-white group-hover:scale-110 transition-transform flex-shrink-0">
            <LogoYE className="w-full h-full" />
          </div>
          <div className="leading-tight">
            <h1 className="text-[13px] font-black uppercase tracking-tighter">Young Engineers Organization</h1>
          </div>
        </Link>
      </div>
      
      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto overflow-x-hidden custom-scrollbar">
        <div className="text-[10px] uppercase text-slate-800 dark:text-slate-200 font-black px-4 mb-4 tracking-[0.2em] mt-2">Navigation</div>
        
        {navLinks.slice(0, 3).map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            title={link.name}
            className={({ isActive }) => isActive ? 'sidebar-item-active' : 'sidebar-item'}
          >
            <link.icon className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{link.name}</span>
          </NavLink>
        ))}
        
        <div className="text-[10px] uppercase text-slate-800 dark:text-slate-200 font-black px-4 mt-10 mb-4 tracking-[0.2em]">Ecosystem</div>
        
        {navLinks.slice(3).map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            title={link.name}
            className={({ isActive }) => isActive ? 'sidebar-item-active' : 'sidebar-item'}
          >
            <link.icon className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{link.name}</span>
          </NavLink>
        ))}

        {user && (
           <>
            <div className="text-[10px] uppercase text-slate-800 dark:text-slate-200 font-black px-4 mt-10 mb-4 tracking-[0.2em]">
              {profile?.role === 'admin' ? 'Admin Menu' : profile?.role === 'staff' ? 'Staff Menu' : 'Student Menu'}
            </div>
            
            {profile?.role === 'admin' ? (
              <>
                <NavLink
                  to="/dashboard"
                  title="Admin Profile"
                  className={({ isActive }) => isActive ? 'sidebar-item-active' : 'sidebar-item'}
                >
                  <User className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">Admin Profile</span>
                </NavLink>
                <NavLink
                  to="/admin"
                  title="Admin Panel"
                  className={({ isActive }) => isActive ? 'sidebar-item-active' : 'sidebar-item'}
                >
                  <Shield className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">Admin Panel</span>
                </NavLink>
                <NavLink
                  to="/staff"
                  title="Staff Portal (Instructor)"
                  className={({ isActive }) => isActive ? 'sidebar-item-active' : 'sidebar-item'}
                >
                  <Briefcase className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">Staff Portal</span>
                </NavLink>
              </>
            ) : profile?.role === 'staff' ? (
              <>
                <NavLink
                  to="/dashboard"
                  title="My Profile"
                  className={({ isActive }) => isActive ? 'sidebar-item-active' : 'sidebar-item'}
                >
                  <User className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">My Profile</span>
                </NavLink>
                <NavLink
                  to="/staff"
                  title="Staff Portal"
                  className={({ isActive }) => isActive ? 'sidebar-item-active' : 'sidebar-item'}
                >
                  <Briefcase className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">Staff Portal</span>
                </NavLink>
              </>
            ) : (
              <>
                <NavLink
                  to="/dashboard"
                  title="Student Portal"
                  className={({ isActive }) => isActive ? 'sidebar-item-active' : 'sidebar-item'}
                >
                  <User className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">Student Portal</span>
                </NavLink>
              </>
            )}
           </>
        )}
      </nav>

      <div className="p-6">
        <div className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-4 transition-colors">
          <div className="flex items-center justify-between mb-3">
             <p className="text-[10px] text-slate-800 dark:text-slate-200 uppercase font-black tracking-widest">Status</p>
             <div className={`w-2 h-2 rounded-full animate-pulse capitalize ${isOnline ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`}></div>
          </div>
          <p className={`text-xs font-black uppercase tracking-tight transition-colors ${isOnline ? 'text-slate-900 dark:text-white' : 'text-red-500 font-extrabold'}`}>
            {isOnline ? 'OPERATIONAL ECOSYSTEM' : 'SYSTEM DISCONNECTED'}
          </p>
          <div className="mt-3 w-full h-1 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden transition-colors">
            <div className={`h-full rounded-full transition-all duration-500 ${isOnline ? 'bg-blue-600' : 'bg-red-500 animate-pulse'}`} style={{ width: isOnline ? '84%' : '100%' }}></div>
          </div>
          <p className="text-[9px] font-semibold text-slate-500 dark:text-slate-450 mt-2 leading-relaxed">
            {isOnline ? 'All secure integrations active.' : 'Connection interrupted. Workspace in local mode. Retrying...'}
          </p>
        </div>
        
        {user && (
          <button 
            onClick={() => signOut().then(() => navigate('/'))}
            title="Sign Out"
            className="w-full mt-6 flex items-center justify-center gap-2 px-4 py-2 text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors text-xs font-black uppercase tracking-widest"
          >
            <LogOut className="w-3.5 h-3.5" /> 
            <span>Sign Out</span>
          </button>
        )}
      </div>
    </aside>
  );
}

export function MobileSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Training', path: '/courses', icon: BookOpen },
    { name: 'Services', path: '/services', icon: HardHat },
    { name: 'Projects', path: '/portfolio', icon: Rocket },
    { name: 'Project Support', path: '/project-request', icon: Briefcase },
    { name: 'Verification', path: '/verify', icon: FileText },
    { name: 'Community', path: '/community', icon: Users },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm lg:hidden"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 z-[101] flex flex-col h-full shadow-2xl lg:hidden overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <Link to="/" className="flex items-center gap-3 group" onClick={onClose}>
                <div className="w-10 h-10 flex items-center justify-center">
                  <LogoYE className="w-full h-full" />
                </div>
                <div className="leading-tight">
                  <h1 className="text-xs font-black uppercase tracking-tighter text-slate-950 dark:text-white">Young Engineers Organization</h1>
                </div>
              </Link>
              <button 
                onClick={onClose}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-1 p-6 space-y-2 overflow-y-auto custom-scrollbar">
              <div className="text-[10px] uppercase text-zinc-500 font-extrabold tracking-[0.2em] mb-4">Navigation</div>
              
              {navLinks.slice(0, 3).map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={onClose}
                  className={({ isActive }) => 
                    isActive 
                      ? 'flex items-center gap-4 px-4 py-3 rounded-2xl bg-blue-600 text-white font-black text-xs shadow-lg shadow-blue-600/20 transition-all' 
                      : 'flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 font-black text-xs transition-all'
                  }
                >
                  <link.icon className="w-4 h-4 flex-shrink-0" />
                  <span>{link.name}</span>
                </NavLink>
              ))}

              <div className="border-t border-slate-100 dark:border-slate-800/80 my-5 pt-5">
                <div className="text-[10px] uppercase text-zinc-500 font-extrabold tracking-[0.2em] mb-4">Ecosystem</div>
              </div>

              {navLinks.slice(3).map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={onClose}
                  className={({ isActive }) => 
                    isActive 
                      ? 'flex items-center gap-4 px-4 py-3 rounded-2xl bg-blue-600 text-white font-black text-xs shadow-lg shadow-blue-600/20 transition-all' 
                      : 'flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 font-black text-xs transition-all'
                  }
                >
                  <link.icon className="w-4 h-4 flex-shrink-0" />
                  <span>{link.name}</span>
                </NavLink>
              ))}

              {user && (
                <div className="border-t border-slate-100 dark:border-slate-800/80 my-5 pt-5">
                  <div className="text-[10px] uppercase text-zinc-500 font-extrabold tracking-[0.2em] mb-4">
                    {profile?.role === 'admin' ? 'Admin Menu' : profile?.role === 'staff' ? 'Staff Menu' : 'Student Menu'}
                  </div>
                  
                  {profile?.role === 'admin' ? (
                    <div className="space-y-2">
                      <NavLink
                        to="/dashboard"
                        onClick={onClose}
                        className={({ isActive }) => 
                          isActive 
                            ? 'flex items-center gap-4 px-4 py-3 rounded-2xl bg-blue-600 text-white font-black text-xs shadow-lg shadow-blue-600/20 transition-all' 
                            : 'flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 font-black text-xs transition-all'
                        }
                      >
                        <User className="w-4 h-4 flex-shrink-0" />
                        <span>Admin Profile</span>
                      </NavLink>
                      <NavLink
                        to="/admin"
                        onClick={onClose}
                        className={({ isActive }) => 
                          isActive 
                            ? 'flex items-center gap-4 px-4 py-3 rounded-2xl bg-blue-600 text-white font-black text-xs shadow-lg shadow-blue-600/20 transition-all' 
                            : 'flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 font-black text-xs transition-all'
                        }
                      >
                        <Shield className="w-4 h-4 flex-shrink-0" />
                        <span>Admin Panel</span>
                      </NavLink>
                      <NavLink
                        to="/staff"
                        onClick={onClose}
                        className={({ isActive }) => 
                          isActive 
                            ? 'flex items-center gap-4 px-4 py-3 rounded-2xl bg-blue-600 text-white font-black text-xs shadow-lg shadow-blue-600/20 transition-all' 
                            : 'flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 font-black text-xs transition-all'
                        }
                      >
                        <Briefcase className="w-4 h-4 flex-shrink-0" />
                        <span>Staff Portal</span>
                      </NavLink>
                    </div>
                  ) : profile?.role === 'staff' ? (
                    <div className="space-y-2">
                      <NavLink
                        to="/dashboard"
                        onClick={onClose}
                        className={({ isActive }) => 
                          isActive 
                            ? 'flex items-center gap-4 px-4 py-3 rounded-2xl bg-blue-600 text-white font-black text-xs shadow-lg shadow-blue-600/20 transition-all' 
                            : 'flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 font-black text-xs transition-all'
                        }
                      >
                        <User className="w-4 h-4 flex-shrink-0" />
                        <span>My Profile</span>
                      </NavLink>
                      <NavLink
                        to="/staff"
                        onClick={onClose}
                        className={({ isActive }) => 
                          isActive 
                            ? 'flex items-center gap-4 px-4 py-3 rounded-2xl bg-blue-600 text-white font-black text-xs shadow-lg shadow-blue-600/20 transition-all' 
                            : 'flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 font-black text-xs transition-all'
                        }
                      >
                        <Briefcase className="w-4 h-4 flex-shrink-0" />
                        <span>Staff Portal</span>
                      </NavLink>
                    </div>
                  ) : (
                    <NavLink
                      to="/dashboard"
                      onClick={onClose}
                      className={({ isActive }) => 
                        isActive 
                          ? 'flex items-center gap-4 px-4 py-3 rounded-2xl bg-blue-600 text-white font-black text-xs shadow-lg shadow-blue-600/20 transition-all' 
                          : 'flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 font-black text-xs transition-all'
                      }
                    >
                      <User className="w-4 h-4 flex-shrink-0" />
                      <span>Student Portal</span>
                    </NavLink>
                  )}
                </div>
              )}
            </nav>

            <div className="p-6 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/50">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] text-slate-850 dark:text-zinc-400 uppercase font-extrabold tracking-widest">Status</p>
                <div className={`w-2 h-2 rounded-full animate-pulse capitalize ${isOnline ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`}></div>
              </div>
              <p className={`text-[10px] font-black uppercase tracking-tight mb-2 ${isOnline ? 'text-slate-900 dark:text-white' : 'text-red-500 font-extrabold'}`}>
                {isOnline ? 'OPERATIONAL ECOSYSTEM' : 'SYSTEM DISCONNECTED'}
              </p>
              <p className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                {isOnline ? 'All secure integrations active.' : 'Connection interrupted. Workspace in local mode. Retrying...'}
              </p>
              
              {user && (
                <button 
                  onClick={() => signOut().then(() => { onClose(); navigate('/'); })}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-2xl transition-all text-xs font-black uppercase tracking-widest cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function TopHeader({ onMenuClick }: { onMenuClick?: () => void }) {
  const { user, profile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header id="main-top-header" className="h-20 flex-shrink-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-4 md:px-8 z-40 transition-all duration-300">
      <div className="flex items-center gap-4">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer mr-1"
            title="Open Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="flex items-center gap-2 lg:hidden">
          <LogoYE className="w-8 h-8 font-black shrink-0" />
          <span className="text-xs font-black uppercase tracking-tight text-black dark:text-white sm:hidden truncate max-w-[120px]">
            Young Engineers Organization
          </span>
        </div>
        <div className="flex flex-col hidden sm:flex">
          <h2 className="text-sm font-black text-black dark:text-white uppercase tracking-[0.1em]">Young Engineers Organization</h2>
          <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Global Technical Hub</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-3 bg-slate-100 dark:bg-white/5 px-4 py-2 border border-slate-200 dark:border-white/10 rounded-xl group focus-within:border-blue-500/50 transition-colors">
           <Search className="w-3.5 h-3.5 text-slate-500 group-focus-within:text-blue-500" />
           <input type="text" placeholder="TERMINAL SEARCH..." className="bg-transparent border-none outline-none text-[10px] font-black uppercase tracking-widest placeholder:text-slate-500 dark:placeholder:text-slate-700 w-48 text-black dark:text-white" />
        </div>

        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-4 border-l border-slate-200 dark:border-white/5 pl-6 transition-colors">
          {!user && (
            <div className="hidden sm:flex items-center gap-3">
              <Link to="/login" className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-black dark:hover:text-white transition-colors">
                Login
              </Link>
              <Link to="/login?mode=register" className="btn-futuristic px-4 py-2 text-[10px]">
                Sign Up
              </Link>
            </div>
          )}
          <div className="text-right hidden sm:block">
            <p className="text-[11px] font-black uppercase tracking-tighter text-black dark:text-white">{user ? profile?.displayName : 'Guest Operator'}</p>
            <p className="text-[10px] text-blue-600 dark:text-blue-500 font-bold uppercase tracking-widest">{user ? profile?.role : 'Unauthorized'}</p>
          </div>
          <Link to={user ? "/dashboard" : "/login"} className="w-10 h-10 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden hover:border-blue-500/50 transition-all active:scale-90 flex-shrink-0">
             {user ? (
               <img src={profile?.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
             ) : (
               <div className="w-full h-full flex items-center justify-center text-slate-500"><User className="w-5 h-5" /></div>
             )}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="h-12 border-t border-slate-200 dark:border-white/5 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-8 text-[10px] text-slate-800 dark:text-slate-200 font-black uppercase w-full transition-colors">
      <div className="tracking-widest">
        &copy; 2026 Young Engineers Organization. All rights reserved.
      </div>
      <div className="hidden md:flex gap-6 text-slate-500 tracking-[0.2em]">
        <Link to="/legal" className="hover:text-blue-600 dark:hover:text-blue-500 transition-colors">Legal</Link>
        <Link to="/privacy" className="hover:text-blue-600 dark:hover:text-blue-500 transition-colors">Privacy</Link>
        <Link to="/terms" className="hover:text-blue-600 dark:hover:text-blue-500 transition-colors">Terms</Link>
        <Link to="/support" className="hover:text-blue-600 dark:hover:text-blue-500 transition-colors">Support</Link>
      </div>
    </footer>
  );
}

// Keeping old names but redirected
export const Navbar = () => null; 
