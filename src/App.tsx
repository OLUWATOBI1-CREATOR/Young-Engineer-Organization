import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar, TopHeader, Footer, MobileSidebar } from './components/Navigation';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { ThemeProvider } from './components/ThemeProvider';
// Firestore connection check removed

// Lazy load pages for performance
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Courses = lazy(() => import('./pages/Courses'));
const Services = lazy(() => import('./pages/Services'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const Blog = lazy(() => import('./pages/Blog'));
const Community = lazy(() => import('./pages/Community'));
const Contact = lazy(() => import('./pages/Contact'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Admin = lazy(() => import('./pages/Admin'));
const Staff = lazy(() => import('./pages/Staff'));
const VerifyCertificate = lazy(() => import('./pages/VerifyCertificate'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Apply = lazy(() => import('./pages/Apply'));
const CertificateGenerator = lazy(() => import('./pages/CertificateGenerator'));

const ProjectRequest = lazy(() => import('./pages/ProjectRequest'));
const Terms = lazy(() => import('./pages/Terms'));
const LegalNotice = lazy(() => import('./pages/LegalNotice'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Support = lazy(() => import('./pages/Support'));

function ProtectedRoute({ children, allowedRoles = [] }: { children: React.ReactNode, allowedRoles?: string[] }) {
  const { user, profile, loading } = useAuth();
  
  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles.length > 0 && profile && !allowedRoles.includes(profile.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Connection verification removed
  }, []);

  return (
    <ThemeProvider defaultTheme="dark" storageKey="app-theme">
      <AuthProvider>
        <div className="flex bg-slate-50 dark:bg-slate-950 text-black dark:text-white h-[100dvh] w-full overflow-hidden font-sans transition-colors">
          <Sidebar />
          <MobileSidebar isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
          
          <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
            <TopHeader onMenuClick={() => setIsMobileMenuOpen(true)} />
            
            <main className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth custom-scrollbar">
              <div className="p-4 md:p-8 min-h-full flex flex-col">
                <Suspense fallback={
                  <div className="flex items-center justify-center min-h-[400px]">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-xl animate-spin shadow-[0_0_15px_rgba(37,99,235,0.3)]"></div>
                  </div>
                }>
                  <div className="flex-1">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/courses" element={<Courses />} />
                      <Route path="/courses/:id" element={<CourseDetail />} />
                      <Route path="/apply" element={<Apply />} />
                      <Route path="/services" element={<Services />} />
                      <Route path="/portfolio" element={<Portfolio />} />
                      <Route path="/blog" element={<Blog />} />
                      <Route path="/blog/:slug" element={<BlogPost />} />
                      <Route path="/community" element={<Community />} />
                      <Route path="/contact" element={<Contact />} />
                      <Route path="/terms" element={<Terms />} />
                      <Route path="/legal" element={<LegalNotice />} />
                      <Route path="/privacy" element={<PrivacyPolicy />} />
                      <Route path="/support" element={<Support />} />
                      <Route path="/verify" element={<VerifyCertificate />} />
                      <Route path="/project-request" element={<ProjectRequest />} />
                      <Route path="/login" element={<Login />} />
                      
                      <Route path="/dashboard" element={
                        <ProtectedRoute>
                          <Dashboard />
                        </ProtectedRoute>
                      } />
                      
                      <Route path="/certificate/:id" element={<CertificateGenerator />} />
                      
                      <Route path="/admin/*" element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <Admin />
                        </ProtectedRoute>
                      } />

                      <Route path="/staff/*" element={
                        <ProtectedRoute allowedRoles={['staff', 'admin']}>
                          <Staff />
                        </ProtectedRoute>
                      } />

                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </div>
                </Suspense>
                
                <div className="mt-auto pt-10">
                  <Footer />
                </div>
              </div>
            </main>
          </div>
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
