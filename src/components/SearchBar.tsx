import React, { useState, useEffect, useRef } from 'react';
import { Search, Loader2, Settings, History, ListMusic, Heart, Clock, X } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  onOpenSettings: () => void;
  viewMode: 'search' | 'queue' | 'history' | 'likes';
  setViewMode: (mode: 'search' | 'queue' | 'history' | 'likes') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export function SearchBar({ onSearch, isLoading, onOpenSettings, viewMode, setViewMode, searchQuery, setSearchQuery }: SearchBarProps) {
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const saved = localStorage.getItem('recentSearches');
    return saved ? JSON.parse(saved) : [];
  });
  const [isFocused, setIsFocused] = useState(false);
  const searchBarRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const q = searchQuery.trim();
      onSearch(q);
      setViewMode('search');
      setRecentSearches(prev => {
        const filtered = prev.filter(s => s.toLowerCase() !== q.toLowerCase());
        return [q, ...filtered].slice(0, 5);
      });
      setIsFocused(false);
    }
  };

  const handleRecentClick = (query: string) => {
    setSearchQuery(query);
    onSearch(query);
    setViewMode('search');
    setIsFocused(false);
    
    setRecentSearches(prev => {
      const filtered = prev.filter(s => s.toLowerCase() !== query.toLowerCase());
      return [query, ...filtered].slice(0, 5);
    });
  };

  const removeRecentStatus = (e: React.MouseEvent, queryToRemove: string) => {
    e.stopPropagation();
    setRecentSearches(prev => prev.filter(s => s !== queryToRemove));
  };

  return (
    <div className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-lg border-b border-zinc-800 px-6 py-4 flex items-center gap-4">
      <div className="flex items-center gap-2">
        <span className="text-xl font-bold text-white hidden md:block tracking-tight cursor-default whitespace-nowrap">Music Touch</span>
      </div>
      <form ref={searchBarRef} onSubmit={handleSubmit} className="flex-1 max-w-2xl mx-auto relative px-4">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder="Search for songs, artists, or albums..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-full py-3 pl-12 pr-12 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
          {isLoading && (
            <Loader2 className="absolute right-4 w-5 h-5 text-zinc-400 animate-spin" />
          )}
        </div>
        
        {isFocused && recentSearches.length > 0 && (
          <div className="absolute top-full left-4 right-4 mt-2 bg-zinc-900 border border-zinc-700 rounded-2xl shadow-xl overflow-hidden py-2 animate-in fade-in zoom-in-95 duration-100">
            {recentSearches.map((recent, index) => (
              <div 
                key={index}
                className="flex items-center justify-between px-4 py-3 hover:bg-zinc-800/80 cursor-pointer group transition-colors"
                onClick={() => handleRecentClick(recent)}
              >
                <div className="flex items-center text-zinc-300 group-hover:text-white flex-1 truncate pr-4">
                  <History className="w-4 h-4 mr-3 text-zinc-500 group-hover:text-blue-400 flex-shrink-0" />
                  <span className="truncate">{recent}</span>
                </div>
                <button
                  onClick={(e) => removeRecentStatus(e, recent)}
                  className="text-zinc-500 hover:text-zinc-300 p-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </form>
      <div className="flex items-center gap-3">
        <button
          onClick={() => setViewMode(viewMode === 'likes' ? 'search' : 'likes')}
          className={`p-2 rounded-full transition-colors ${viewMode === 'likes' ? 'bg-zinc-800 text-pink-400' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'}`}
          title="Liked Songs"
        >
          <Heart className={`w-5 h-5 ${viewMode === 'likes' ? 'fill-pink-400 text-pink-400' : ''}`} />
        </button>
        <button
          onClick={() => setViewMode(viewMode === 'history' ? 'search' : 'history')}
          className={`p-2 rounded-full transition-colors ${viewMode === 'history' ? 'bg-zinc-800 text-blue-400' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'}`}
          title="Listening History"
        >
          <History className="w-5 h-5" />
        </button>
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-full transition-colors text-zinc-400 hover:text-white hover:bg-zinc-800/50"
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
