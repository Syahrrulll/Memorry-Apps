import { useMemo, useCallback } from 'react';

// Daftar terfilter + galeri — dipindah dari App.jsx (fase 2).
// Dipisah dari useSearchFilter karena butuh memories/notes yang baru
// didefinisikan setelah state pencarian; hook ini dipanggil di posisi
// processList semula. Param `type` pada processList asal tidak pernah
// dipakai, jadi dihapus (3 call site ada di dalam hook ini).
export function useFilteredLists({ memories, notes, search }) {
  const { debouncedSearchQuery, selectedMoodFilter, sortOrder, showFavoritesOnly } = search;

  const processList = useCallback((list) => {
    if (!list || !Array.isArray(list)) return [];
    let filtered = list.filter(item => {
      const matchTitle = item.title ? String(item.title).toLowerCase().includes(debouncedSearchQuery.toLowerCase()) : false;
      const matchContent = item.content ? String(item.content).toLowerCase().includes(debouncedSearchQuery.toLowerCase()) : false;
      const matchMood = selectedMoodFilter === 'Semua' || item.mood === selectedMoodFilter;
      return (matchTitle || matchContent || debouncedSearchQuery === '') && matchMood;
    });
    if (showFavoritesOnly) filtered = filtered.filter(item => item.isFavorite);
    return filtered.sort((a, b) => sortOrder === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
  }, [debouncedSearchQuery, selectedMoodFilter, showFavoritesOnly, sortOrder]);

  const galleryItems = useMemo(() => {
    const memoryImages = (memories || []).filter(m => { const ml = m.media || (m.images ? m.images.map(img => ({ type: 'image', src: img, thumbnail: img })) : (m.image ? [{ type: 'image', src: m.image, thumbnail: m.image }] : [])); return ml.length > 0; }).map(m => ({ ...m, galleryType: 'memory', displayMedia: m.media?.[0] || { type: 'image', src: m.image, thumbnail: m.image } }));
    const noteImages = (notes || []).filter(n => n.drawImage).map(n => ({ ...n, galleryType: 'note', displayMedia: { type: 'image', src: n.drawImage, thumbnail: n.drawImage } }));
    return [...memoryImages, ...noteImages];
  }, [memories, notes]);

  const filteredMemories = useMemo(() => processList(memories), [memories, processList]);
  const filteredNotes = useMemo(() => processList(notes), [notes, processList]);
  const filteredGallery = useMemo(() => processList(galleryItems), [galleryItems, processList]);

  return { processList, galleryItems, filteredMemories, filteredNotes, filteredGallery };
}
