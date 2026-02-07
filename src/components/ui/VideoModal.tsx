'use client';

import React from 'react';
import { X, ExternalLink } from 'lucide-react';
import clsx from 'clsx';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
}

export default function VideoModal({ isOpen, onClose, videoUrl }: VideoModalProps) {
  if (!isOpen || !videoUrl) return null;

  // Simple YouTube Embed Helper
  const getEmbedUrl = (url: string) => {
    try {
        let embedId = '';
        if (url.includes('youtube.com/watch?v=')) {
            embedId = url.split('v=')[1].split('&')[0];
        } else if (url.includes('youtu.be/')) {
            embedId = url.split('youtu.be/')[1].split('?')[0];
        }
        
        if (embedId) {
            return `https://www.youtube.com/embed/${embedId}?autoplay=1`;
        }
        return null;
    } catch (e) {
        return null;
    }
  };

  const embedUrl = getEmbedUrl(videoUrl);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-800">
           <div className="flex items-center gap-2">
                <span className="text-red-600 font-bold">▶</span>
                <span className="font-bold text-gray-900 dark:text-white">Video Reference</span>
           </div>
           <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors">
             <X size={24} />
           </button>
        </div>

        {/* Video Body */}
        <div className="relative aspect-video bg-black flex items-center justify-center">
            {embedUrl ? (
                 <iframe 
                    width="100%" 
                    height="100%" 
                    src={embedUrl} 
                    title="YouTube video player" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    referrerPolicy="strict-origin-when-cross-origin" 
                    allowFullScreen
                    className="absolute inset-0 w-full h-full"
                ></iframe>
            ) : (
                <div className="text-center p-8 text-white">
                    <p className="mb-4">Could not embed this video.</p>
                    <a 
                        href={videoUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700"
                    >
                        <ExternalLink size={16} /> Open in new tab
                    </a>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
