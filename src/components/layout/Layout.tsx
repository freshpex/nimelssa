import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHome, FaVoteYea, FaChartBar, FaUserShield, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import NimelsaLogo from '../ui/NimelsaLogo';
import InstallPwaButton from '../InstallPwaButton';
import NetworkStatusBanner from '../NetworkStatusBanner';
import type { ReactNode } from 'react';

interface NavbarProps {
  onOpenSidebar: () => void;
}

const Navbar = ({ onOpenSidebar }: NavbarProps) => {
  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="bg-white shadow-md fixed top-0 left-0 right-0 z-10 backdrop-blur-sm bg-white/95"
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <motion.div
            whileHover={{ rotate: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <NimelsaLogo className="h-10 w-auto" />
          </motion.div>
          <motion.span 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="font-bold text-xl text-accent hidden md:inline-block"
          >
            NIMELSSA
          </motion.span>
        </Link>
        
        <nav className="hidden md:flex items-center space-x-6">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive 
                ? 'text-primary font-medium border-b-2 border-primary pb-1' 
                : 'text-gray-600 hover:text-primary border-b-2 border-transparent hover:border-primary/30 pb-1 transition-all duration-200'
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/vote"
            className={({ isActive }) =>
              isActive 
                ? 'text-primary font-medium border-b-2 border-primary pb-1' 
                : 'text-gray-600 hover:text-primary border-b-2 border-transparent hover:border-primary/30 pb-1 transition-all duration-200'
            }
          >
            Vote
          </NavLink>
          <NavLink
            to="/results"
            className={({ isActive }) =>
              isActive 
                ? 'text-primary font-medium border-b-2 border-primary pb-1' 
                : 'text-gray-600 hover:text-primary border-b-2 border-transparent hover:border-primary/30 pb-1 transition-all duration-200'
            }
          >
            Results
          </NavLink>
        </nav>
        
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onOpenSidebar}
          className="md:hidden text-gray-600 hover:text-primary focus:outline-none p-2"
          aria-label="Open menu"
        >
          <FaBars size={24} />
        </motion.button>
      </div>
    </motion.header>
  );
};

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user, signOut, isAdmin } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  const menuItems = [
    { to: "/", icon: <FaHome />, label: "Home" },
    { to: "/vote", icon: <FaVoteYea />, label: "Vote" },
    { to: "/results", icon: <FaChartBar />, label: "Results" },
    ...(isAdmin ? [{ to: "/admin", icon: <FaUserShield />, label: "Admin" }] : [])
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black backdrop-blur-sm z-20"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ x: '100%', opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.5 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-0 right-0 h-full w-72 bg-white z-30 shadow-lg overflow-y-auto border-l border-gray-200"
          >
            <div className="p-5 flex justify-between items-center border-b">
              <div className="flex items-center gap-2">
                <NimelsaLogo className="h-8 w-auto" />
                <h2 className="font-bold text-accent">NIMELSSA</h2>
              </div>
              <motion.button
                whileHover={{ rotate: 90 }}
                transition={{ duration: 0.2 }}
                onClick={onClose}
                className="text-gray-600 hover:text-primary focus:outline-none p-1"
                aria-label="Close menu"
              >
                <FaTimes size={20} />
              </motion.button>
            </div>
            
            <nav className="p-5">
              <motion.ul 
                className="space-y-1"
                initial="closed"
                animate="open"
                variants={{
                  open: {
                    transition: { staggerChildren: 0.07, delayChildren: 0.2 }
                  },
                  closed: {}
                }}
              >
                {menuItems.map((item) => (
                  <motion.li
                    key={item.to}
                    variants={{
                      open: {
                        opacity: 1,
                        y: 0,
                        transition: {
                          type: "spring",
                          stiffness: 300,
                          damping: 24
                        }
                      },
                      closed: { opacity: 0, y: 20 }
                    }}
                  >
                    <NavLink
                      to={item.to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center p-3 rounded-lg transition-all duration-200 ${
                          isActive 
                            ? 'bg-primary/10 text-primary font-medium shadow-sm' 
                            : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                        }`
                      }
                    >
                      <span className="mr-4">{item.icon}</span> {item.label}
                    </NavLink>
                  </motion.li>
                ))}
              </motion.ul>
              
              {user && (
                <motion.div 
                  className="mt-8 pt-5 border-t"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <button
                    onClick={handleSignOut}
                    className="flex items-center w-full p-3 text-left text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all duration-200"
                  >
                    <span className="mr-4"><FaSignOutAlt /></span> Sign Out
                  </button>
                </motion.div>
              )}
            </nav>
            
            <motion.div 
              className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <p className="text-xs text-gray-500 text-center">
                NIMELSSA Voting Platform
                <br />
                <span className="font-medium">Version 1.0</span>
              </p>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const openSidebar = () => setSidebarOpen(true);
  const closeSidebar = () => setSidebarOpen(false);
    return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar onOpenSidebar={openSidebar} />
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />      
      <NetworkStatusBanner />
      <motion.main 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 pt-24 pb-16 flex-grow"
      >
        {children}
      </motion.main><footer className="bg-gradient-to-r from-accent/5 to-primary/5 border-t py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <NimelsaLogo className="h-10 w-auto" />
              <div>
                <div className="font-semibold text-accent">NIMELSSA</div>
                <div className="text-xs text-gray-500">Nigerian Medical Laboratory Science Students' Association</div>
              </div>
            </div>
            <div className="flex items-center">
              <InstallPwaButton />
            </div>
          </div>
          
          <div className="mt-6 pt-4 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center">
            <div className="text-sm text-gray-600 mb-4 md:mb-0">
              © {new Date().getFullYear()} NIMELSSA Voting Platform. All rights reserved.
            </div>
            <div className="flex gap-4 text-gray-500 text-sm">
              <a href="#" className="hover:text-primary transition-colors duration-200">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors duration-200">Terms of Service</a>
              <a href="#" className="hover:text-primary transition-colors duration-200">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
