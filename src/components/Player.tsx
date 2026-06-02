import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Loader2 } from 'lucide-react';
import ReactPlayer from 'react-player';
import { YTSong } from '../types';

interface PlayerProps {
  currentTrack: YTSong | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
}

export function Player({ currentTrack, isPlaying, onPlayPause, onNext, onPrevious }: PlayerProps) {
  const [duration, setDuration] = React.useState(0);
  const [played, setPlayed] = React.useState(0);
  const [volume, setVolume] = React.useState(0.8);
  const [isMuted, setIsMuted] = React.useState(false);
  const [isBuffering, setIsBuffering] = React.useState(false);
  const playerRef = React.useRef<HTMLVideoElement>(null);

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const date = new Date(seconds * 1000);
    const hh = date.getUTCHours();
    const mm = date.getUTCMinutes();
    const ss = date.getUTCSeconds().toString().padStart(2, '0');
    if (hh) {
      return `${hh}:${mm.toString().padStart(2, '0')}:${ss}`;
    }
    return `${mm}:${ss}`;
  };

  const currentThumbnail = currentTrack?.thumbnails?.[0]?.url || 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?q=80&w=200&auto=format&fit=crop';
  const artistName = Array.isArray(currentTrack?.artist) 
    ? currentTrack?.artist.map(a => a.name).join(', ') 
    : currentTrack?.artist?.name;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-24 bg-zinc-900 border-t border-zinc-800 flex items-center justify-between px-4 sm:px-6 shadow-2xl z-50">
      
      {/* Hidden ReactPlayer for audio */}
      {currentTrack && (
        <ReactPlayer
          ref={playerRef}
          src={`https://www.youtube.com/watch?v=${currentTrack.videoId}`}
          playing={isPlaying}
          volume={volume}
          muted={isMuted}
          width="0"
          height="0"
          onTimeUpdate={(e) => setPlayed(e.currentTarget.currentTime)}
          onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => setIsBuffering(false)}
          onEnded={onNext}
          config={{
            youtube: {
              disablekb: 1,
              // v3 uses flat config structure for standard vars if any, or they can be omitted since we hide it anyway
            }
          }}
        />
      )}

      {/* Left: Track Info */}
      <div className="flex items-center w-1/3 truncate">
        {currentTrack ? (
          <>
            <img src={currentThumbnail} alt="cover" className="w-14 h-14 rounded-md object-cover flex-shrink-0" />
            <div className="ml-4 truncate">
              <h4 className="text-white font-medium text-sm truncate">{currentTrack.name}</h4>
              <p className="text-zinc-400 text-xs truncate mt-0.5">{artistName || 'Unknown Artist'}</p>
            </div>
          </>
        ) : (
          <div className="flex items-center opacity-50">
            <div className="w-14 h-14 bg-zinc-800 rounded-md"></div>
            <div className="ml-4">
              <div className="h-4 w-32 bg-zinc-800 rounded mb-2"></div>
              <div className="h-3 w-20 bg-zinc-800 rounded"></div>
            </div>
          </div>
        )}
      </div>

      {/* Center: Controls */}
      <div className="flex flex-col items-center justify-center w-1/3 max-w-md">
        <div className="flex items-center space-x-6">
          <button 
            onClick={onPrevious}
            className="text-zinc-400 hover:text-white transition cursor-pointer disabled:opacity-50"
            disabled={!currentTrack || !onPrevious}
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>
          
          <button 
            onClick={onPlayPause}
            disabled={!currentTrack}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-black hover:scale-105 transition cursor-pointer disabled:opacity-50 disabled:hover:scale-100"
          >
            {isBuffering ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-1" />
            )}
          </button>

          <button 
            onClick={onNext}
            className="text-zinc-400 hover:text-white transition cursor-pointer disabled:opacity-50"
            disabled={!currentTrack || !onNext}
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
        </div>

        <div className="flex items-center w-full mt-2 space-x-2 text-xs text-zinc-400">
          <span className="w-10 text-right">{formatTime(played)}</span>
          <div 
            className="flex-1 h-1 bg-zinc-700 rounded-full cursor-pointer relative group"
            onClick={(e) => {
              if (playerRef.current && duration) {
                const rect = e.currentTarget.getBoundingClientRect();
                const percent = (e.clientX - rect.left) / rect.width;
                playerRef.current.currentTime = percent * duration;
              }
            }}
          >
            <div 
              className="absolute top-0 left-0 h-full bg-white group-hover:bg-blue-500 rounded-full" 
              style={{ width: `${duration ? (played / duration) * 100 : 0}%` }}
            />
          </div>
          <span className="w-10">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Volume */}
      <div className="flex items-center justify-end w-1/3 space-x-3">
        <button 
          onClick={() => setIsMuted(!isMuted)} 
          className="text-zinc-400 hover:text-white transition"
        >
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <div 
          className="w-24 h-1 bg-zinc-700 rounded-full cursor-pointer relative group"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            setVolume(percent);
            setIsMuted(false);
          }}
        >
          <div 
            className="absolute top-0 left-0 h-full bg-zinc-300 group-hover:bg-blue-500 rounded-full" 
            style={{ width: `${isMuted ? 0 : volume * 100}%` }}
          />
        </div>
      </div>

    </div>
  );
}
