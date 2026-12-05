import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DailyQuote = React.memo(({ isQuoteExpanded, lifeQuotes }) => {
  const [currentQuote, setCurrentQuote] = useState(lifeQuotes[0]);
  useEffect(() => { 
    const interval = setInterval(() => { 
      setCurrentQuote(prev => lifeQuotes[(lifeQuotes.indexOf(prev) + 1) % lifeQuotes.length]); 
    }, 8000); 
    return () => clearInterval(interval); 
  }, [lifeQuotes]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.p 
        key={currentQuote}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        className={`${isQuoteExpanded ? '' : 'line-clamp-1'} leading-relaxed px-4`}
      >
        {String(currentQuote)}
      </motion.p>
    </AnimatePresence>
  );
});

export default DailyQuote;
