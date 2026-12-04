import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NavBtn from '../NavBtn.jsx';
import { Home, Image as ImageIcon, Edit, LayoutGrid, Calendar, Lock, Target, Plus, Menu } from 'lucide-react';
import { navLeftVariants, navRightVariants } from '../../lib/animations.js';
import { playSound } from '../../lib/sound.js';

// BottomNav — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function BottomNav({ p }) {
  const { isNavOpen, isDarkMode, perfMode, localProfile, activeTab, handleNavClick, setIsNavOpen, isSoundOn, resetForm, setIsModalOpen, theme } = p;
  return (
<motion.div initial={{ y: 100 }} animate={{ y: 0 }} transition={{ type: 'spring', delay: 0.2 }} className="fixed bottom-4 sm:bottom-6 left-0 right-0 z-40 px-2 sm:px-6 pointer-events-none flex justify-center">
            <div className="relative w-full max-w-2xl mx-auto flex justify-center items-center">
            <motion.nav
              initial="closed"
              animate={isNavOpen ? "open" : "closed"}
              variants={{
                closed: {
                  clipPath: "inset(0% 50% 0% 50% round 999px)",
                  transition: { type: "spring", stiffness: 300, damping: 35, delay: 0.2 }
                },
                open: {
                  clipPath: "inset(0% 0% 0% 0% round 999px)",
                  transition: { type: "spring", stiffness: 300, damping: 25 }
                }
              }}
                className={`w-full rounded-full flex justify-between items-center px-0.5 sm:px-4 md:px-8 py-2.5 sm:py-3 overflow-visible ${isDarkMode ? (perfMode === 'low' ? 'bg-slate-900/95 shadow-xl border border-slate-700' : 'glass-nav bg-slate-900/60 shadow-2xl border border-slate-700/40') : (perfMode === 'low' ? 'bg-white/95 shadow-xl border border-slate-200' : 'glass-nav bg-white/40 shadow-2xl border border-white/40')} ${!isNavOpen ? 'pointer-events-none' : 'pointer-events-auto'}`}
            >
              <motion.div
                className="flex-1 flex justify-start sm:justify-around items-center"
                variants={{
                  open: { transition: { staggerChildren: 0.08, staggerDirection: -1 } },
                  closed: { transition: { staggerChildren: 0.05, staggerDirection: 1 } }
                }}
              >
                {localProfile?.showDashboard !== false ? (
                  <>
                    <NavBtn custom={0} id="dashboard" icon={Home} label="BERANDA" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={1} id="timeline" icon={ImageIcon} label="ARSIP" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={2} id="notes" icon={Edit} label="CATATAN" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={3} id="gallery" icon={LayoutGrid} label="GALERI" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                  </>
                ) : (
                  <>
                    <NavBtn custom={1} id="timeline" icon={ImageIcon} label="ARSIP" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={2} id="notes" icon={Edit} label="CATATAN" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                    <NavBtn custom={3} id="gallery" icon={LayoutGrid} label="GALERI" activeTab={activeTab} onClick={handleNavClick} variants={navLeftVariants} />
                  </>
                )}
              </motion.div>

                <div className="w-8 sm:w-12 md:w-[60px] shrink-0 pointer-events-none"></div>

              <motion.div
                className="flex-1 flex justify-end sm:justify-around items-center"
                variants={{
                  open: { transition: { staggerChildren: 0.08 } },
                  closed: { transition: { staggerChildren: 0.05, staggerDirection: -1 } }
                }}
              >
                <NavBtn custom={0} id="timetable" icon={Calendar} label="AGENDA" activeTab={activeTab} onClick={handleNavClick} variants={navRightVariants} />
                <NavBtn custom={1} id="capsule" icon={Lock} label="KAPSUL" activeTab={activeTab} onClick={handleNavClick} variants={navRightVariants} />
                <NavBtn custom={2} id="bucket" icon={Target} label="IMPIAN" activeTab={activeTab} onClick={handleNavClick} variants={navRightVariants} />
              </motion.div>
            </motion.nav>
            <button
              onClick={() => {
                if (!isNavOpen) {
                  setIsNavOpen(true);
                  playSound('click', isSoundOn);
                } else {
                  setIsNavOpen(false);
                  resetForm();
                  setIsModalOpen(true);
                  playSound('open', isSoundOn);
                }
              }}
              className={`absolute bottom-3 sm:bottom-4 z-[60] pointer-events-auto shrink-0 ${theme.accent} ${theme.btnHover} text-white p-3 sm:p-4 rounded-full shadow-lg transition-all duration-500 hover:scale-110 active:scale-95 border-4 border-white dark:border-slate-600/50 group shadow-indigo-200`}
            >
              <div className="relative w-5 h-5 sm:w-[26px] sm:h-[26px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isNavOpen ? 'plus' : 'menu'}
                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    {isNavOpen ? <Plus size={20} strokeWidth={3} className="sm:w-[26px] sm:h-[26px] group-hover:rotate-90 transition-transform" /> : <Menu size={20} strokeWidth={3} className="sm:w-[26px] sm:h-[26px]" />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </button>
          </div>
        </motion.div>
  );
}
