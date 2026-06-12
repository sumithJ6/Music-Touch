import React, { useEffect, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Loader2, ListMusic, Heart, Share2, Check, Shuffle, Repeat, Repeat1 } from 'lucide-react';
import ReactPlayer from 'react-player';
import { YTSong } from '../types';
import { Visualizer } from './Visualizer';

interface PlayerProps {
  currentTrack: YTSong | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
  onToggleQueue?: () => void;
  isQueueVisible?: boolean;
  volume: number;
  onVolumeChange: (vol: number) => void;
  initialPosition?: number;
  onPositionChange: (time: number) => void;
  isLiked?: boolean;
  onToggleLike?: () => void;
  isShuffle?: boolean;
  onToggleShuffle?: () => void;
  repeatMode?: 0 | 1 | 2;
  onToggleRepeat?: () => void;
}

export function Player({ 
  currentTrack, 
  isPlaying, 
  onPlayPause, 
  onNext, 
  onPrevious, 
  onToggleQueue, 
  isQueueVisible,
  volume,
  onVolumeChange,
  initialPosition,
  onPositionChange,
  isLiked,
  onToggleLike,
  isShuffle,
  onToggleShuffle,
  repeatMode,
  onToggleRepeat
}: PlayerProps) {
  const [duration, setDuration] = React.useState(0);
  const [played, setPlayed] = React.useState(0);
  const [isMuted, setIsMuted] = React.useState(false);
  const [isBuffering, setIsBuffering] = React.useState(false);
  const [seeking, setSeeking] = React.useState(false);
  const [copied, setCopied] = useState(false);
  const playerRef = React.useRef<ReactPlayer>(null);

  const handleShare = async () => {
    if (!currentTrack) return;
    const url = `https://www.youtube.com/watch?v=${currentTrack.videoId}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: currentTrack.name,
          text: `Listen to ${currentTrack.name} on Music Touch`,
          url: url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (e) {
      console.error('Failed to share', e);
    }
  };

  useEffect(() => {
    if (initialPosition && playerRef.current) {
      playerRef.current.seekTo(initialPosition, 'seconds');
      setPlayed(initialPosition);
    }
  }, [currentTrack]);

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

  const handleEnded = () => {
    if (repeatMode === 2) {
       // Repeat One
       playerRef.current?.seekTo(0);
       setPlayed(0);
    } else if (onNext) {
       onNext();
    }
  };

  const currentThumbnail = currentTrack?.thumbnails?.[0]?.url || 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?q=80&w=200&auto=format&fit=crop';
  const artistName = Array.isArray(currentTrack?.artist) 
    ? currentTrack?.artist.map(a => a.name).join(', ') 
    : currentTrack?.artist?.name;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 sm:p-0 sm:h-24 bg-zinc-900 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 shadow-2xl z-50">
      
      {currentTrack && (
        <ReactPlayer
          ref={playerRef}
          url={`https://www.youtube.com/watch?v=${currentTrack.videoId}`}
          playing={isPlaying && !seeking}
          volume={volume}
          muted={isMuted}
          width="0"
          height="0"
          onProgress={(e: any) => {
            if (!seeking) {
              setPlayed(e.playedSeconds);
              onPositionChange(e.playedSeconds);
            }
          }}
          onDuration={(total: number) => setDuration(total)}
          onBuffer={() => setIsBuffering(true)}
          onBufferEnd={() => setIsBuffering(false)}
          onEnded={handleEnded}
          config={{
            youtube: {
              playerVars: { disablekb: 1 },
            }
          }}
        />
      )}

      {/* Background Visualizer (Absolute) */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20 hidden sm:block">
         <Visualizer isPlaying={isPlaying && !isBuffering} volume={isMuted ? 0 : volume} />
      </div>

      {/* Left: Track Info */}
      <div className="flex items-center w-full sm:w-1/3 truncate mb-4 sm:mb-0 z-10 justify-between sm:justify-start">
        <div className="flex items-center flex-1 truncate">
          {currentTrack ? (
            <>
              <img src={currentThumbnail} alt="cover" className="w-12 h-12 sm:w-14 sm:h-14 rounded-md object-cover flex-shrink-0" />
              <div className="ml-4 mr-4 truncate flex-1">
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
        <div className="flex items-center space-x-1 sm:space-x-2">
          {currentTrack && onToggleLike && (
            <button 
              onClick={onToggleLike}
              className={`p-2 transition rounded-full flex-shrink-0 ${isLiked ? 'text-pink-400' : 'text-zinc-400 hover:text-pink-400'}`}
              title={isLiked ? "Unlike" : "Like"}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-pink-400' : ''}`} />
            </button>
          )}
          {currentTrack && (
            <button 
              onClick={handleShare}
              className="p-2 text-zinc-400 hover:text-white transition rounded-full flex-shrink-0 relative hidden sm:block"
              title="Share"
            >
              {copied ? <Check className="w-5 h-5 text-green-400" /> : <Share2 className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Center: Controls */}
      <div className="flex flex-col items-center justify-center w-full sm:w-1/3 max-w-md z-10">
        <div className="flex items-center justify-center space-x-4 sm:space-x-6 w-full mb-1">
          {onToggleShuffle && (
            <button 
              onClick={onToggleShuffle}
              className={`transition cursor-pointer p-2 rounded-full hover:bg-zinc-800/50 ${isShuffle ? 'text-blue-400' : 'text-zinc-400 hover:text-white'}`}
              disabled={!currentTrack}
              title="Shuffle"
            >
              <Shuffle className="w-4 h-4 fill-current" />
            </button>
          )}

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
            className="w-12 h-12 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-white text-black hover:scale-105 transition cursor-pointer disabled:opacity-50 disabled:hover:scale-100 shadow-xl"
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

          {onToggleRepeat && (
            <button 
              onClick={onToggleRepeat}
              className={`transition cursor-pointer p-2 rounded-full hover:bg-zinc-800/50 ${repeatMode !== 0 ? 'text-blue-400' : 'text-zinc-400 hover:text-white'}`}
              disabled={!currentTrack}
              title={repeatMode === 2 ? "Repeat One" : "Repeat All"}
            >
              {repeatMode === 2 ? (
                <Repeat1 className="w-4 h-4 fill-current" />
              ) : (
                <Repeat className="w-4 h-4 fill-current" />
              )}
            </button>
          )}
        </div>

        <div className="flex items-center w-full space-x-3 text-xs text-zinc-400 font-medium z-20">
          <span className="w-10 text-right">{formatTime(played)}</span>
          <div className="relative flex-1 h-2 sm:h-1.5 bg-zinc-800 rounded-full group flex items-center">
            <div 
              className="absolute top-0 left-0 bottom-0 bg-white group-hover:bg-blue-400 rounded-full pointer-events-none transition-colors"
              style={{ width: `${(played / (duration || 100)) * 100}%` }} 
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-4 h-4 sm:w-3 sm:h-3 bg-white rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 shadow-xl pointer-events-none transition-opacity" />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step="any"
              value={played}
              onMouseDown={() => setSeeking(true)}
              onChange={(e) => {
                setPlayed(parseFloat(e.target.value));
              }}
              onMouseUp={(e) => {
                setSeeking(false);
                const val = parseFloat(e.currentTarget.value);
                playerRef.current?.seekTo(val, 'seconds');
                onPositionChange(val);
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <span className="w-10">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Volume & Queue */}
      <div className="hidden sm:flex items-center justify-end w-1/3 space-x-3 pr-2 z-10">
        {onToggleQueue && (
          <button 
            onClick={onToggleQueue}
            className={`transition mr-2 p-2 rounded-full hover:bg-zinc-800/50 ${isQueueVisible ? 'text-blue-400' : 'text-zinc-400 hover:text-white'}`}
            title="Toggle Queue"
          >
            <ListMusic className="w-5 h-5" />
          </button>
        )}
        <button 
          onClick={() => setIsMuted(!isMuted)} 
          className="text-zinc-400 hover:text-white transition"
        >
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <div className="relative w-24 h-5 flex items-center group">
          <div className="absolute w-full h-1 bg-zinc-700 rounded-full group-hover:bg-zinc-600 transition-colors"></div>
          <div 
            className="absolute h-1 bg-white group-hover:bg-blue-400 rounded-full pointer-events-none transition-colors"
            style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
          ></div>
          <input 
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              onVolumeChange(val);
              if (val > 0) setIsMuted(false);
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>

    </div>
  );
}
