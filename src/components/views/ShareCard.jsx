import React from 'react';
import MoodParticles from '../MoodParticles.jsx';
import { Quote } from 'lucide-react';

// ShareCard — dipindah dari App.jsx (fase 3). Perilaku & tampilan verbatim;
// semua state/handler diterima lewat satu prop `p` (viewProps dari App).
export default function ShareCard({ p }) {
  const { shareCardRef, isDarkMode, selectedItem, theme, perfMode } = p;
  return (
<div style={{ position: 'absolute', top: 0, left: 0, zIndex: -9999, opacity: 0.01, pointerEvents: 'none' }}>
          <div ref={shareCardRef} className={`relative overflow-hidden ${isDarkMode ? 'bg-[#0f172a]' : 'bg-slate-50'}`} style={{ width: '1200px', height: '630px', fontFamily: 'serif' }}>
            {selectedItem && (
              <>
                {/* Background Mesh Gradients */}
                <div className={`absolute top-[-10%] left-[-10%] w-[80%] h-[80%] rounded-full blur-[150px] opacity-30 ${theme.orb1 || 'bg-indigo-500'}`}></div>
                <div className={`absolute bottom-[-10%] right-[-10%] w-[70%] h-[70%] rounded-full blur-[130px] opacity-20 ${theme.orb2 || 'bg-rose-400'}`}></div>
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[80%] blur-[120px] opacity-10 ${theme.accent || 'bg-white dark:bg-slate-800'}`}></div>
                <div className={`absolute inset-0 ${isDarkMode ? 'opacity-[0.03]' : 'opacity-10'}`} style={{ backgroundImage: 'radial-gradient(#94a3b8 1.5px, transparent 1.5px)', backgroundSize: '48px 48px' }}></div>
                
                {/* Partikel Mood dalam Kartu */}
                <MoodParticles mood={selectedItem.mood} isLocal={true} perfMode={perfMode} />

                <div className="relative z-10 w-full h-full p-16 flex gap-16 items-center">
                  {(selectedItem.media?.[0]?.src || selectedItem.image || selectedItem.drawImage) ? (
                    <>
                      {/* Left Side: Image */}
                      <div className="flex-1 h-[500px] relative">
                        <div className={`w-full h-full rounded-[3.5rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)] border-[12px] ${isDarkMode ? 'border-slate-800/80' : 'border-white'} relative z-10`}>
                          <img 
                            src={selectedItem.media?.[0]?.src || selectedItem.image || selectedItem.drawImage} 
                            className={`w-full h-full ${selectedItem.drawImage ? 'object-contain p-12 bg-white dark:bg-slate-800' : 'object-cover'}`} 
                            alt="ShareContent" 
                          />
                        </div>
                        {/* Tanggal Minimalis (Tanpa Background) */}
                        <div className="absolute -bottom-2 -left-2 z-20 flex flex-col items-start px-4">
                          <span className={`text-[10px] font-black uppercase tracking-[0.4em] ${theme.text} mb-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]`}>Tercatat Pada</span>
                          <span className={`text-lg font-black tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-800'} drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]`}>
                            {selectedItem.date || new Date(selectedItem.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                          </span>
                        </div>
                        <div className={`absolute inset-4 blur-[60px] opacity-30 ${theme.orb1 || 'bg-indigo-500'} -z-10`}></div>
                      </div>

                      {/* Right Side: Content */}
                      <div className={`flex-1 h-[500px] ${isDarkMode ? 'bg-slate-900/40 border-white/5' : 'bg-white/60 border-white'} backdrop-blur-3xl rounded-[3.5rem] p-12 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.4)] border-2 flex flex-col relative`}>
                        <div className="flex items-center justify-between mb-8">
                          <div className="flex items-center gap-4">
                            <span className="text-6xl drop-shadow-2xl">{String(selectedItem.mood)}</span>
                            <div className="h-10 w-[2px] bg-slate-400/20 mx-2"></div>
                            <span className={`px-6 py-2 ${isDarkMode ? 'bg-white/5 text-slate-300' : 'bg-slate-100 text-slate-500'} rounded-full font-black text-[10px] uppercase tracking-[0.25em] border border-white/10`}>
                              {String(selectedItem.category || 'Momen')}
                            </span>
                          </div>
                          <div className={`w-12 h-12 rounded-2xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-50'} flex items-center justify-center border border-white/10 shadow-inner`}>
                            <Quote size={20} className={theme.text} />
                          </div>
                        </div>
                        <h2 className={`text-[2.8rem] font-black font-serif ${isDarkMode ? 'text-white' : 'text-slate-800'} leading-[1.1] mb-6 line-clamp-2 italic`}>
                          {String(selectedItem.title)}
                        </h2>
                        <div className={`w-20 h-1.5 rounded-full mb-8 shadow-sm opacity-60 ${theme.accent || 'bg-indigo-500'}`}></div>
                        <p className={`text-2xl ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} font-serif italic leading-relaxed line-clamp-3 opacity-90 pr-4`}>
                          "{String(selectedItem.content || 'Momen indah yang tersimpan abadi dalam jejak langkah...')}"
                        </p>
                        <div className={`mt-auto pt-8 border-t-2 border-dashed ${isDarkMode ? 'border-white/10' : 'border-slate-200'} flex justify-between items-center`}>
                          <div className="flex items-center gap-4">
                            <div className={`w-14 h-14 ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-900'} rounded-[1.2rem] flex items-center justify-center text-white font-black text-2xl shadow-xl`}>JL</div>
                            <div>
                              <p className={`font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-xl leading-none tracking-tight`}>My Story Book</p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-[0.2em] mt-1.5">Arsip Kenangan</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className={`w-full h-full ${isDarkMode ? 'bg-slate-900/60 border-white/5' : 'bg-white/80 border-white'} backdrop-blur-3xl rounded-[4rem] p-20 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.5)] border-4 flex flex-col items-center justify-center text-center relative`}>
                      <div className="absolute top-12 left-12 opacity-10"><Quote size={80} className={theme.text} /></div>
                      <div className="flex items-center gap-8 mb-12">
                        <span className="text-[7rem] drop-shadow-2xl animate-bounce-slow">{String(selectedItem.mood)}</span>
                        <span className={`px-10 py-4 ${isDarkMode ? 'bg-white/5 text-slate-300' : 'bg-slate-100 text-slate-600'} rounded-full font-black text-xl uppercase tracking-[0.3em] border border-white/10 shadow-xl`}>
                          {String(selectedItem.category || 'Pikiran')}
                        </span>
                      </div>
                      <h2 className={`text-[5.5rem] font-black font-serif ${isDarkMode ? 'text-white' : 'text-slate-800'} leading-[1] mb-10 max-w-5xl line-clamp-2 italic`}>
                        {String(selectedItem.title)}
                      </h2>
                      <div className={`w-48 h-3 rounded-full mb-12 opacity-50 ${theme.accent || 'bg-indigo-500'}`}></div>
                      <p className={`text-[2.6rem] ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} font-serif italic leading-relaxed max-w-4xl line-clamp-3 opacity-90`}>
                        "{String(selectedItem.content || 'Cerita ini adalah bagian dari jejak langkahku...')}"
                      </p>
                      <div className={`absolute bottom-20 left-20 right-20 pt-12 border-t-2 border-dashed ${isDarkMode ? 'border-white/10' : 'border-slate-200'} flex justify-between items-center px-10`}>
                        <div className={`text-2xl ${theme.text} font-black tracking-[0.4em] uppercase opacity-60`}>
                          {selectedItem.date || new Date(selectedItem.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}
                        </div>
                        <div className="flex items-center gap-6">
                          <div className={`w-20 h-20 ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-900'} rounded-[1.5rem] flex items-center justify-center text-white font-black text-4xl shadow-2xl`}>JL</div>
                          <div className="text-left">
                            <p className={`font-black ${isDarkMode ? 'text-white' : 'text-slate-800'} text-3xl leading-none`}>My Story Book</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-2">Personal Journey Archive</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
  );
}
