import React, { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { TrackList } from './components/TrackList';
import { Player } from './components/Player';
import { YTSong } from './types';
import { Music, Info } from 'lucide-react';

export default function App() {
  const [hasAcceptedWarning, setHasAcceptedWarning] = useState(false);
  const [tracks, setTracks] = useState<YTSong[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      // The backend now strictly returns valid playable results from ytmusic-api
      setTracks(data as YTSong[]);
      setHasSearched(true);
    } catch (error) {
      console.error('Failed to search:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlay = (track: YTSong, index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    if (currentTrackIndex !== null) {
      setIsPlaying(!isPlaying);
    }
  };

  const handleNext = () => {
    if (currentTrackIndex !== null && currentTrackIndex < tracks.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
      setIsPlaying(true);
    }
  };

  const handlePrevious = () => {
    if (currentTrackIndex !== null && currentTrackIndex > 0) {
      setCurrentTrackIndex(currentTrackIndex - 1);
      setIsPlaying(true);
    }
  };

  const currentTrack = currentTrackIndex !== null ? tracks[currentTrackIndex] : null;

  if (!hasAcceptedWarning) {
    return (
      <div className="h-screen bg-zinc-950 flex flex-col items-center justify-center font-sans p-6">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 flex flex-col items-center text-center shadow-2xl">
          <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-6">
            <Info className="w-8 h-8 text-blue-500" />
          </div>
          <h1 className="text-2xl font-semibold text-white mb-4">Quick Heads Up</h1>
          <p className="text-zinc-400 mb-6 leading-relaxed text-lg">
            Welcome to our jam space! Just a quick heads-up that this site is still a work-in-progress. Because of that, some of those big Official and VEVO tracks might play hide-and-seek and not show up right now.
          </p>
          <p className="text-zinc-500 text-sm mb-8">
            If you find any bugs, please report them to:<br/>
            <a href="mailto:shadowfighter6480@gmail.com" className="text-blue-400 hover:text-blue-300 transition block mt-2 font-medium">shadowfighter6480@gmail.com</a>
          </p>
          <button
            onClick={() => setHasAcceptedWarning(true)}
            className="w-full bg-white text-black font-semibold py-3 px-6 rounded-full hover:bg-zinc-200 transition-colors"
          >
            I Understand
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-950 font-sans text-zinc-100 overflow-hidden">
      <SearchBar onSearch={handleSearch} isLoading={isLoading} />
      
      {tracks.length > 0 ? (
        <TrackList 
          tracks={tracks} 
          currentTrackId={currentTrack?.videoId}
          onPlay={handlePlay} 
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-zinc-500">
          <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mb-6">
            <Music className="w-10 h-10 text-zinc-600" />
          </div>
          <h2 className="text-xl font-medium text-white mb-2">Welcome to Music Touch</h2>
          <p className="text-zinc-400 max-w-sm text-center">
            {hasSearched && !isLoading 
              ? "We couldn't find any songs matching your search." 
              : "Search for your favorite songs, artists, or albums to start playing."}
          </p>
        </div>
      )}

      {/* Player spacer */}
      {currentTrack && <div className="h-24 flex-shrink-0" />}

      <Player 
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onNext={currentTrackIndex !== null && currentTrackIndex < tracks.length - 1 ? handleNext : undefined}
        onPrevious={currentTrackIndex !== null && currentTrackIndex > 0 ? handlePrevious : undefined}
      />
    </div>
  );
}
