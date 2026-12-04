import { useState, useRef } from 'react';

// State form entri (memory / note / bucket / capsule / reminder / schedule)
// — dipindah dari App.jsx (fase 2). `setIsEditMode`/`setEditingId` milik App
// (state modal) sehingga diterima sebagai argumen; `resetForm` memakainya.
// `agendaSubTab` dan `onboardingProfileInputRef` sengaja TIDAK ikut hook ini:
// keduanya dipakai tab timetable / onboarding, bukan form entri.
export function useEntryForm({ setIsEditMode, setEditingId }) {
  const getTodayDate = () => new Date().toISOString().split('T')[0];
  const getTomorrowDate = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0]; };

  const [entryType, setEntryType] = useState('memory');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [memoryTitle, setMemoryTitle] = useState('');
  const [memoryDate, setMemoryDate] = useState(getTodayDate());
  const [memoryMedia, setMemoryMedia] = useState([]);
  const [memoryMood, setMemoryMood] = useState('😊');
  const [memoryCategory, setMemoryCategory] = useState('Momen Biasa');
  const [memoryContent, setMemoryContent] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  const fileInputRef = useRef(null);
  const profileInputRef = useRef(null);
  const modalRef = useRef(null);

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteColor, setNoteColor] = useState('bg-slate-50 dark:bg-slate-800');
  const [noteMood, setNoteMood] = useState('📝');
  const [noteMode, setNoteMode] = useState('text');
  const [drawColor, setDrawColor] = useState('#1e293b');
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawHistory, setDrawHistory] = useState([]);

  const canvasRef = useRef(null);

  const [bucketTitle, setBucketTitle] = useState('');
  const [capsuleTitle, setCapsuleTitle] = useState('');
  const [capsuleContent, setCapsuleContent] = useState('');
  const [capsuleUnlockDate, setCapsuleUnlockDate] = useState(getTomorrowDate());
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderContent, setReminderContent] = useState('');
  const [reminderDeadline, setReminderDeadline] = useState(getTomorrowDate());
  const [reminderTime, setReminderTime] = useState('09:00');
  const [isAlarm, setIsAlarm] = useState(false);
  const [scheduleTitle, setScheduleTitle] = useState('');
  const [scheduleDay, setScheduleDay] = useState(['Senin']); // Diubah menjadi array untuk multi-select hari
  const [scheduleStart, setScheduleStart] = useState('08:00');
  const [scheduleEnd, setScheduleEnd] = useState('10:00');
  const [scheduleLocation, setScheduleLocation] = useState('');

  const resetForm = () => {
    setMemoryTitle(''); setMemoryDate(getTodayDate()); setMemoryMedia([]); setMemoryMood('😊'); setMemoryCategory('Momen Biasa'); setMemoryContent(''); setIsFavorite(false);
    setNoteTitle(''); setNoteContent(''); setNoteColor('bg-slate-50 dark:bg-slate-800'); setNoteMood('📝'); setNoteMode('text');
    setBucketTitle(''); setCapsuleTitle(''); setCapsuleContent(''); setCapsuleUnlockDate(getTomorrowDate());
    setReminderTitle(''); setReminderContent(''); setReminderDeadline(getTomorrowDate());
    setScheduleTitle(''); setScheduleLocation(''); setScheduleStart('08:00'); setScheduleEnd('10:00');
    setIsEditMode(false); setEditingId(null);
  };

  return {
    entryType, setEntryType,
    isSubmitting, setIsSubmitting,
    memoryTitle, setMemoryTitle,
    memoryDate, setMemoryDate,
    memoryMedia, setMemoryMedia,
    memoryMood, setMemoryMood,
    memoryCategory, setMemoryCategory,
    memoryContent, setMemoryContent,
    isFavorite, setIsFavorite,
    fileInputRef, profileInputRef, modalRef,
    noteTitle, setNoteTitle,
    noteContent, setNoteContent,
    noteColor, setNoteColor,
    noteMood, setNoteMood,
    noteMode, setNoteMode,
    drawColor, setDrawColor,
    isDrawing, setIsDrawing,
    drawHistory, setDrawHistory,
    canvasRef,
    bucketTitle, setBucketTitle,
    capsuleTitle, setCapsuleTitle,
    capsuleContent, setCapsuleContent,
    capsuleUnlockDate, setCapsuleUnlockDate,
    reminderTitle, setReminderTitle,
    reminderContent, setReminderContent,
    reminderDeadline, setReminderDeadline,
    reminderTime, setReminderTime,
    isAlarm, setIsAlarm,
    scheduleTitle, setScheduleTitle,
    scheduleDay, setScheduleDay,
    scheduleStart, setScheduleStart,
    scheduleEnd, setScheduleEnd,
    scheduleLocation, setScheduleLocation,
    resetForm,
  };
}
