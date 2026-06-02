import React from 'react';
import { Search, Loader2 } from 'lucide-react';
import { YTSong } from '../types';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <div className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-lg border-b border-zinc-800 px-6 py-4 flex items-center gap-4">
      <div className="flex items-center gap-2">
        <span className="text-xl font-bold text-white hidden md:block tracking-tight cursor-default">Music Touch</span>
      </div>
      <form onSubmit={handleSubmit} className="flex-1 max-w-2xl mx-auto relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for songs, artists, or albums..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-full py-3 pl-12 pr-12 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
          {isLoading && (
            <Loader2 className="absolute right-4 w-5 h-5 text-zinc-400 animate-spin" />
          )}
        </div>
      </form>
      <div className="w-10 md:w-40 hidden sm:block"></div>
    </div>
  );
}
