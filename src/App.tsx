import React, { useState, useEffect, useRef } from 'react';
import { SearchBar } from './components/SearchBar';
import { TrackList } from './components/TrackList';
import { Player } from './components/Player';
import { QueueList } from './components/QueueList';
import { YTSong } from './types';
import { Music, Info, Sparkles, History, Timer, Heart, Search as SearchIcon } from 'lucide-react';

export default function App() {
  // Initialize states from localStorage
  const [hasAcceptedWarning, setHasAcceptedWarning] = useState(() => {
    return localStorage.getItem('hasAcceptedWarning') === 'true';
  });
  const [aiEnabled, setAiEnabled] = useState(() => {
    return localStorage.getItem('aiEnabled') === 'true';
  });
  const [queue, setQueue] = useState<YTSong[]>(() => {
    const saved = localStorage.getItem('musicQueue');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number | null>(() => {
    const saved = localStorage.getItem('currentTrackIndex');
    return saved !== null ? Number(saved) : null;
  });
  const [volume, setVolume] = useState<number>(() => {
    const saved = localStorage.getItem('playerVolume');
    return saved !== null ? Number(saved) : 0.8;
  });
  const [playbackPositions, setPlaybackPositions] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('playbackPositions');
    return saved ? JSON.parse(saved) : {};
  });
  const [history, setHistory] = useState<YTSong[]>(() => {
    const saved = localStorage.getItem('musicHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const [likes, setLikes] = useState<YTSong[]>(() => {
    const saved = localStorage.getItem('musicLikes');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<YTSong[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [viewMode, setViewMode] = useState<'search' | 'queue' | 'history' | 'likes'>('search');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [sleepEndTime, setSleepEndTime] = useState<number | null>(null);
  const [sleepTimeRemaining, setSleepTimeRemaining] = useState<number | null>(null);
  
  // Streaming app features
  const [repeatMode, setRepeatMode] = useState<0 | 1 | 2>(0); // 0 = None, 1 = All, 2 = One
  const [isShuffle, setIsShuffle] = useState(false);
  
  useEffect(() => {
    if (sleepEndTime) {
      const interval = setInterval(() => {
        const remainingStr = ((sleepEndTime - Date.now()) / 1000 / 60);
        if (remainingStr <= 0) {
          setIsPlaying(false);
          setSleepEndTime(null);
          setSleepTimeRemaining(null);
        } else {
          setSleepTimeRemaining(Math.ceil(remainingStr));
        }
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setSleepTimeRemaining(null);
    }
  }, [sleepEndTime]);

  const handleSetSleepTimer = (minutes: number) => {
    if (minutes === 0) setSleepEndTime(null);
    else setSleepEndTime(Date.now() + minutes * 60 * 1000);
  };
  
  // To avoid duplicate related fetching
  const lastFetchedRelatedFor = useRef<string | null>(null);

  // Persistence hooks
  useEffect(() => {
    localStorage.setItem('hasAcceptedWarning', String(hasAcceptedWarning));
    localStorage.setItem('aiEnabled', String(aiEnabled));
  }, [hasAcceptedWarning, aiEnabled]);

  useEffect(() => {
    localStorage.setItem('musicQueue', JSON.stringify(queue));
  }, [queue]);

  useEffect(() => {
    if (currentTrackIndex !== null) {
      localStorage.setItem('currentTrackIndex', String(currentTrackIndex));
    } else {
      localStorage.removeItem('currentTrackIndex');
    }
  }, [currentTrackIndex]);

  useEffect(() => {
    localStorage.setItem('playerVolume', String(volume));
  }, [volume]);

  useEffect(() => {
    localStorage.setItem('playbackPositions', JSON.stringify(playbackPositions));
  }, [playbackPositions]);

  useEffect(() => {
    localStorage.setItem('musicHistory', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('musicLikes', JSON.stringify(likes));
  }, [likes]);

  const fetchRelatedSongs = async (song: YTSong) => {
    if (!aiEnabled || lastFetchedRelatedFor.current === song.videoId) return;
    lastFetchedRelatedFor.current = song.videoId;

    try {
      const res = await fetch('/api/gemini/related-songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentSong: song }),
      });
      const data = await res.json();
      if (data.songs && data.songs.length > 0) {
        setQueue(prev => {
          // Check if songs are already in queue to prevent dupes
          const existingIds = new Set(prev.map(t => t.videoId));
          const newSongs = data.songs.filter((t: YTSong) => !existingIds.has(t.videoId));
          return [...prev, ...newSongs];
        });
      }
    } catch (err) {
      console.error('Failed to fetch AI related songs', err);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setIsLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      setSearchResults(data as YTSong[]);
      setHasSearched(true);
      setViewMode('search');
    } catch (error) {
      console.error('Failed to search:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleArtistClick = (artistName: string) => {
    handleSearch(artistName);
  };

  const handlePlayFromSearch = (track: YTSong, index: number) => {
    setQueue([track]);
    setCurrentTrackIndex(0);
    setIsPlaying(true);
  };

  const handleStartRadio = (track: YTSong) => {
    setQueue([track]);
    setCurrentTrackIndex(0);
    setIsPlaying(true);
    fetchRelatedSongs(track);
  };

  const handlePlayFromQueue = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  };

  const handleAddToQueue = (track: YTSong) => {
    setQueue(prev => [...prev, track]);
    if (currentTrackIndex === null) {
      setCurrentTrackIndex(0);
    }
  };

  const handleRemoveFromQueue = (index: number) => {
    setQueue(prev => prev.filter((_, i) => i !== index));
    if (currentTrackIndex !== null) {
      if (index < currentTrackIndex) {
        setCurrentTrackIndex(currentTrackIndex - 1);
      } else if (index === currentTrackIndex) {
        setIsPlaying(false);
      }
    }
  };

  const handleReorderQueue = (newQueue: YTSong[]) => {
    const currentTrackObj = currentTrackIndex !== null ? queue[currentTrackIndex] : null;
    setQueue(newQueue);
    if (currentTrackObj) {
      const newIdx = newQueue.indexOf(currentTrackObj);
      if (newIdx !== -1) setCurrentTrackIndex(newIdx);
    }
  };

  const handleNext = () => {
    if (queue.length === 0) return;
    
    if (isShuffle) {
      // Pick a random track that isn't the current one (if there's more than 1)
      if (queue.length > 1) {
        let nextIdx = currentTrackIndex;
        while (nextIdx === currentTrackIndex) {
          nextIdx = Math.floor(Math.random() * queue.length);
        }
        setCurrentTrackIndex(nextIdx);
        setIsPlaying(true);
      } else {
        setCurrentTrackIndex(0);
        setIsPlaying(true);
      }
      return;
    }

    if (currentTrackIndex !== null && currentTrackIndex < queue.length - 1) {
      const nextIdx = currentTrackIndex + 1;
      setCurrentTrackIndex(nextIdx);
      setIsPlaying(true);
    } else if (repeatMode === 1 && queue.length > 0) {
      // Repeat All
      setCurrentTrackIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(false); // End of queue
    }
  };

  const handleRemoveFromHistory = (trackToDelete: YTSong) => {
    setHistory(prev => prev.filter(t => t.videoId !== trackToDelete.videoId));
  };

  const handleToggleLike = (track: YTSong) => {
    setLikes(prev => {
      const isLiked = prev.some(t => t.videoId === track.videoId);
      if (isLiked) {
        return prev.filter(t => t.videoId !== track.videoId);
      }
      return [track, ...prev];
    });
  };

  const handleRemoveFromLikes = (trackToDelete: YTSong) => {
    setLikes(prev => prev.filter(t => t.videoId !== trackToDelete.videoId));
  };

  const handlePrevious = () => {
    if (currentTrackIndex !== null && currentTrackIndex > 0) {
      setCurrentTrackIndex(currentTrackIndex - 1);
      setIsPlaying(true);
    } else if (queue.length > 0) {
      // If at start, jump to end to loop if repeat mode allows, or just stay
      if (repeatMode === 1) {
         setCurrentTrackIndex(queue.length - 1);
         setIsPlaying(true);
      } else {
         setCurrentTrackIndex(0);
         setIsPlaying(true);
      }
    }
  };

  const handlePositionChange = (videoId: string, time: number) => {
    setPlaybackPositions(prev => ({
      ...prev,
      [videoId]: time
    }));
  };

  const handleWarningSubmit = (enableAi: boolean) => {
    setAiEnabled(enableAi);
    setHasAcceptedWarning(true);
  };

  const currentTrack = currentTrackIndex !== null && queue.length > 0 && currentTrackIndex < queue.length 
    ? queue[currentTrackIndex] 
    : null;

  useEffect(() => {
    if (currentTrack) {
      setHistory(prev => {
        const filtered = prev.filter(t => t.videoId !== currentTrack.videoId);
        return [currentTrack, ...filtered].slice(0, 100);
      });
    }
  }, [currentTrack]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input field
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }
      
      switch(e.code) {
        case 'Space':
          e.preventDefault();
          if (currentTrack) setIsPlaying(p => !p);
          break;
        case 'MediaPlayPause':
          if (currentTrack) setIsPlaying(p => !p);
          break;
        case 'MediaTrackNext':
          handleNext();
          break;
        case 'MediaTrackPrevious':
          handlePrevious();
          break;
        case 'KeyM':
          setVolume(v => v > 0 ? 0 : 0.8);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTrack, queue.length, handleNext, handlePrevious]);

  if (!hasAcceptedWarning) {
    return (
      <div className="h-screen bg-zinc-950 flex flex-col items-center justify-center font-sans p-6 overflow-y-auto">
        <div className="max-w-2xl w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 flex flex-col shadow-2xl pb-12">
          <div className="flex items-center space-x-4 mb-8">
             <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center">
               <Info className="w-7 h-7 text-red-500" />
             </div>
             <div>
               <h1 className="text-2xl font-bold text-white tracking-tight">DISCLAIMER</h1>
               <p className="text-zinc-400">Important Information Regarding the Application</p>
             </div>
          </div>
          <div className="space-y-6 text-zinc-300 text-base leading-relaxed mb-8">
            <p className="bg-zinc-800/50 p-4 rounded-lg border border-zinc-700/50">
              Welcome to our jam space! Just a quick heads-up that this site is still a work-in-progress. Because of that, some of those big Official and VEVO tracks might play hide-and-seek and not show up right now. 
            </p>
            <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-blue-400 mb-2">Device Compatibility Notice</h3>
              <p className="text-zinc-300">
                If you are using a tablet or PC, you can continue using this site. If you are using a mobile device, please visit our dedicated mobile experience for the best performance.
              </p>
            </div>
            <p className="text-zinc-500 text-sm mt-4">
              If you find any bugs, please report them to: 
              <br/><a href="mailto:shadowfighter6480@gmail.com" className="text-blue-400 hover:underline">shadowfighter6480@gmail.com</a>
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 mt-auto">
            <a
              href="https://musictouchmobile.onrender.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-zinc-800 text-white font-semibold py-4 px-6 rounded-xl hover:bg-zinc-700 transition-all flex justify-center items-center text-center"
            >
              Click here for Mobile Device
            </a>
            <button
              onClick={() => {
                // Set AI enabled true by default
                setAiEnabled(true);
                setHasAcceptedWarning(true);
              }}
              className="flex-1 bg-white text-black font-semibold py-4 px-6 rounded-xl hover:bg-zinc-200 hover:scale-[1.02] active:scale-[0.98] transition-all flex justify-center items-center"
            >
              Continue to Site (Tablet/PC)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-950 font-sans text-zinc-100 overflow-hidden">
      <SearchBar 
        onSearch={handleSearch} 
        isLoading={isLoading} 
        onOpenSettings={() => setIsSettingsOpen(true)}
        viewMode={viewMode}
        setViewMode={setViewMode}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      
      {viewMode === 'queue' ? (
        <QueueList 
          queue={queue}
          currentTrackIndex={currentTrackIndex}
          onPlay={handlePlayFromQueue}
          onReorder={handleReorderQueue}
          onRemove={handleRemoveFromQueue}
          onStartRadio={aiEnabled ? handleStartRadio : undefined}
        />
      ) : viewMode === 'history' ? (
        history.length > 0 ? (
          <div className="flex-1 overflow-y-auto pb-32 px-6 py-4">
             <div className="max-w-5xl mx-auto">
               <h2 className="text-xl font-semibold mb-4 text-white">Listening History</h2>
               <TrackList 
                tracks={history} 
                currentTrackId={currentTrack?.videoId}
                onPlay={handlePlayFromSearch} 
                onAddToQueue={handleAddToQueue}
                onRemove={handleRemoveFromHistory}
                onStartRadio={aiEnabled ? handleStartRadio : undefined}
                likes={likes}
                onToggleLike={handleToggleLike}
                onArtistClick={handleArtistClick}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-zinc-500">
             <History className="w-12 h-12 text-zinc-700 mb-4" />
             <p>Your listening history is empty.</p>
          </div>
        )
      ) : viewMode === 'likes' ? (
        likes.length > 0 ? (
          <div className="flex-1 overflow-y-auto pb-32 px-6 py-4">
             <div className="max-w-5xl mx-auto">
               <h2 className="text-xl font-semibold mb-4 text-white">Liked Songs</h2>
               <TrackList 
                tracks={likes} 
                currentTrackId={currentTrack?.videoId}
                onPlay={handlePlayFromSearch} 
                onAddToQueue={handleAddToQueue}
                onRemove={handleRemoveFromLikes}
                onStartRadio={aiEnabled ? handleStartRadio : undefined}
                likes={likes}
                onToggleLike={handleToggleLike}
                onArtistClick={handleArtistClick}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-zinc-500">
             <Heart className="w-12 h-12 text-zinc-700 mb-4" />
             <p>You haven't liked any songs yet.</p>
          </div>
        )
      ) : searchResults.length > 0 ? (
        <TrackList 
          tracks={searchResults} 
          currentTrackId={currentTrack?.videoId}
          onPlay={handlePlayFromSearch} 
          onAddToQueue={handleAddToQueue}
          onStartRadio={aiEnabled ? handleStartRadio : undefined}
          likes={likes}
          onToggleLike={handleToggleLike}
          onArtistClick={handleArtistClick}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-12 overflow-y-auto w-full relative">
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-900/20 to-transparent pointer-events-none"></div>
          <div className="flex flex-col items-center w-full max-w-2xl mt-8 mb-auto z-10">
            {hasSearched && !isLoading ? (
              <>
                <div className="w-20 h-20 bg-zinc-900/50 rounded-2xl flex items-center justify-center mb-6 border border-zinc-800">
                  <Music className="w-10 h-10 text-zinc-500" />
                </div>
                <h2 className="text-2xl font-semibold text-white mb-3">No Results Found</h2>
                <p className="text-zinc-400 text-center text-lg">
                  We couldn't find any songs matching your search. Give it another try.
                </p>
              </>
            ) : !isLoading && (
              <div className="w-full flex flex-col items-center space-y-12 py-16">
                <div className="text-center space-y-6">
                  <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
                    What do you want to play?
                  </h1>
                  <p className="text-lg text-zinc-400 max-w-lg mx-auto">
                    Search for artists, songs, or albums. Dive into a seamless listening experience tailored for you.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-3xl mt-8">
                  <div className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800/50 flex flex-col items-center text-center hover:bg-zinc-900/60 transition cursor-default">
                    <SearchIcon className="w-8 h-8 text-blue-400 mb-4" />
                    <h3 className="font-medium text-white mb-2">Instant Search</h3>
                    <p className="text-sm text-zinc-400">Find exactly what you're looking for in milliseconds.</p>
                  </div>
                  <div className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800/50 flex flex-col items-center text-center hover:bg-zinc-900/60 transition cursor-default">
                    <Sparkles className="w-8 h-8 text-purple-400 mb-4" />
                    <h3 className="font-medium text-white mb-2">Song Radio</h3>
                    <p className="text-sm text-zinc-400">Let AI generate continuous playlists based on your vibe.</p>
                  </div>
                  <div className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800/50 flex flex-col items-center text-center hover:bg-zinc-900/60 transition cursor-default">
                    <Heart className="w-8 h-8 text-pink-400 mb-4" />
                    <h3 className="font-medium text-white mb-2">Library</h3>
                    <p className="text-sm text-zinc-400">Save your favorite tracks and revisit your listening history.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 transition-all duration-300">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold text-white mb-6">Settings</h2>
            
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-medium flex items-center"><Timer className="w-4 h-4 text-blue-400 mr-2" /> Sleep Timer</h3>
                  <p className="text-sm text-zinc-400 mt-1">
                    {sleepTimeRemaining ? `Pausing in ${sleepTimeRemaining} mins` : 'Pause playback automatically.'}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                   <select 
                    value={sleepTimeRemaining || 0}
                    onChange={(e) => handleSetSleepTimer(Number(e.target.value))}
                    className="bg-zinc-800 text-white text-sm rounded-lg p-2 border border-zinc-700 outline-none"
                   >
                     <option value={0}>Off</option>
                     <option value={15}>15m</option>
                     <option value={30}>30m</option>
                     <option value={45}>45m</option>
                     <option value={60}>60m</option>
                   </select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-medium flex items-center"><Sparkles className="w-4 h-4 text-blue-400 mr-2" /> AI-Powered Song Radio</h3>
                  <p className="text-sm text-zinc-400 mt-1">Enable the 'Song Radio' option to use AI to queue related songs.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={aiEnabled} onChange={(e) => setAiEnabled(e.target.checked)} className="sr-only peer" />
                  <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                </label>
              </div>

              <div className="pt-6 border-t border-zinc-800">
                <button 
                  onClick={() => { setHistory([]); setIsSettingsOpen(false); setViewMode('search'); }}
                  className="w-full text-left text-red-400 hover:text-red-300 transition-colors text-sm font-medium p-3 rounded-lg hover:bg-red-400/10 -ml-3"
                >
                  Clear Listening History
                </button>
              </div>
            </div>

            <button 
              onClick={() => setIsSettingsOpen(false)}
              className="mt-8 w-full bg-zinc-800 text-white font-semibold py-3 rounded-xl hover:bg-zinc-700 transition active:scale-[0.98]"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Player spacer to avoid content overlap */}
      {currentTrack && <div className="h-40 sm:h-24 flex-shrink-0" />}

      <Player 
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onPlayPause={() => setIsPlaying(!isPlaying)}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onToggleQueue={() => setViewMode(viewMode === 'queue' ? 'search' : 'queue')}
        isQueueVisible={viewMode === 'queue'}
        volume={volume}
        onVolumeChange={setVolume}
        initialPosition={currentTrack ? playbackPositions[currentTrack.videoId] || 0 : 0}
        onPositionChange={(time) => currentTrack && handlePositionChange(currentTrack.videoId, time)}
        isLiked={currentTrack ? likes.some(t => t.videoId === currentTrack.videoId) : false}
        onToggleLike={() => currentTrack && handleToggleLike(currentTrack)}
        isShuffle={isShuffle}
        onToggleShuffle={() => setIsShuffle(!isShuffle)}
        repeatMode={repeatMode}
        onToggleRepeat={() => setRepeatMode(r => (r + 1) % 3 as 0 | 1 | 2)}
      />
    </div>
  );
}
