import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHome, FaVoteYea, FaChartBar, FaUserShield, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import NimelsaLogo from '../ui/NimelsaLogo';
import InstallPwaButton from '../InstallPwaButton';
import type { ReactNode } from 'react';

interface NavbarProps {
  onOpenSidebar: () => void;
}

const Navbar = ({ onOpenSidebar }: NavbarProps) => {
  return (
    <header className="bg-white shadow-sm fixed top-0 left-0 right-0 z-10">      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <NimelsaLogo className="h-10 w-auto" />
          <span className="font-bold text-xl text-accent hidden md:inline-block">NIMELSSA</span>
        </Link>
        
        <nav className="hidden md:flex items-center space-x-6">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? 'text-primary font-medium' : 'text-gray-600 hover:text-primary'
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/vote"
            className={({ isActive }) =>
              isActive ? 'text-primary font-medium' : 'text-gray-600 hover:text-primary'
            }
          >
            Vote
          </NavLink>
          <NavLink
            to="/results"
            className={({ isActive }) =>
              isActive ? 'text-primary font-medium' : 'text-gray-600 hover:text-primary'
            }
          >
            Results
          </NavLink>
        </nav>
        
        <button
          onClick={onOpenSidebar}
          className="md:hidden text-gray-600 hover:text-primary focus:outline-none"
          aria-label="Open menu"
        >
          <FaBars size={24} />
        </button>
      </div>
    </header>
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

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black z-20"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed top-0 right-0 h-full w-64 bg-white z-30 shadow-lg overflow-y-auto"
          >
            <div className="p-4 flex justify-between items-center border-b">
              <h2 className="text-lg font-semibold">Menu</h2>
              <button
                onClick={onClose}
                className="text-gray-600 hover:text-primary focus:outline-none"
                aria-label="Close menu"
              >
                <FaTimes size={20} />
              </button>
            </div>
            
            <nav className="p-4">
              <ul className="space-y-2">
                <li>
                  <NavLink
                    to="/"
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center p-2 rounded-md ${
                        isActive ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-100'
                      }`
                    }
                  >
                    <FaHome className="mr-3" /> Home
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/vote"
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center p-2 rounded-md ${
                        isActive ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-100'
                      }`
                    }
                  >
                    <FaVoteYea className="mr-3" /> Vote
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/results"
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center p-2 rounded-md ${
                        isActive ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-100'
                      }`
                    }
                  >
                    <FaChartBar className="mr-3" /> Results
                  </NavLink>
                </li>
                {isAdmin && (
                  <li>
                    <NavLink
                      to="/admin"
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center p-2 rounded-md ${
                          isActive ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-100'
                        }`
                      }
                    >
                      <FaUserShield className="mr-3" /> Admin
                    </NavLink>
                  </li>
                )}
              </ul>
              
              {user && (
                <div className="mt-8 pt-4 border-t">
                  <button
                    onClick={handleSignOut}
                    className="flex items-center w-full p-2 text-left text-gray-600 hover:bg-gray-100 rounded-md"
                  >
                    <FaSignOutAlt className="mr-3" /> Sign Out
                  </button>
                </div>
              )}
            </nav>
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
      <main className="container mx-auto px-4 pt-20 pb-10 flex-grow">
        {children}
      </main>
      <footer className="bg-white border-t py-4">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-gray-600">
            © {new Date().getFullYear()} NIMELSSA Voting Platform. All rights reserved.
          </div>
          <div className="flex items-center">
            <InstallPwaButton />
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
