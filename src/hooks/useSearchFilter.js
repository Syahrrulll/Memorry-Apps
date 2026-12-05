import { useState, useEffect } from 'react';

// State pencarian + filter — dipindah dari App.jsx (fase 2).
// Tidak butuh data (memories/notes), jadi hook ini boleh dipanggil di posisi
// state pencarian semula. Daftar terfilter ada di useFilteredLists.js.
export function useSearchFilter() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const [selectedMoodFilter, setSelectedMoodFilter] = useState('Semua');
  const [sortOrder, setSortOrder] = useState('newest');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  return {
    searchQuery,
    setSearchQuery,
    debouncedSearchQuery,
    selectedMoodFilter,
    setSelectedMoodFilter,
    sortOrder,
    setSortOrder,
    showFavoritesOnly,
    setShowFavoritesOnly,
  };
}
