import React from 'react';
import { motion } from 'framer-motion';

const NavBtn = React.memo(({ activeTab, id, icon: Icon, label, onClick, variants, custom }) => (
  <motion.button
    custom={custom}
    variants={variants}
    onClick={() => onClick(id)}
    className={`flex-1 min-w-[32px] sm:min-w-[48px] max-w-[64px] shrink flex flex-col items-center px-0.5 sm:px-1 py-1.5 sm:p-2 transition-all ${activeTab === id ? 'text-indigo-600 scale-110 font-black' : 'text-slate-400 dark:text-slate-400 hover:text-indigo-400'}`}
  >
    <Icon size={16} className="sm:w-[18px] sm:h-[18px]" />
    <span className="text-[5px] sm:text-[7px] mt-1 font-bold tracking-widest">{label}</span>
  </motion.button>
));

export default NavBtn;
