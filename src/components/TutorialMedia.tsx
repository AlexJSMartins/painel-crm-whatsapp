import React from 'react';

// Adicionamos o 'video' aos tipos suportados
type MediaType = 'image' | 'gif-video' | 'youtube' | 'video';

interface TutorialMediaProps {
  type: MediaType;
  src: string;         
  alt: string;         
  caption?: string;    
  className?: string;  
}

export const TutorialMedia: React.FC<TutorialMediaProps> = ({ 
  type, 
  src, 
  alt, 
  caption, 
  className = '' 
}) => {
  
  if (type === 'image') {
    return (
      <figure className={`my-8 ${className}`}>
        <img
          src={src}
          alt={alt}
          loading="lazy" 
          className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm object-cover"
        />
        {caption && (
          <figcaption className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400 italic">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (type === 'gif-video') {
    return (
      <figure className={`my-8 ${className}`}>
        <video
          autoPlay
          loop
          muted
          playsInline 
          className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm pointer-events-none"
        >
          <source src={src} type="video/mp4" />
          Seu navegador não suporta a reprodução de vídeos curtos.
        </video>
        {caption && (
          <figcaption className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400 italic">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  // ======================================================
  // NOVO: VÍDEO LOCAL COM ÁUDIO E CONTROLES (ESTILO YOUTUBE)
  // ======================================================
  if (type === 'video') {
    return (
      <figure className={`my-8 ${className}`}>
        <div className="w-full aspect-video rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 bg-black">
          <video
            controls // Habilita play, pause, volume, tela cheia
            className="w-full h-full object-contain"
          >
            <source src={src} type="video/mp4" />
            Seu navegador não suporta a reprodução de vídeos.
          </video>
        </div>
        {caption && (
          <figcaption className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400 italic">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (type === 'youtube') {
    return (
      <figure className={`my-8 ${className}`}>
        <div className="w-full aspect-video rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${src}`}
            title={alt}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
        {caption && (
          <figcaption className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400 italic">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return null;
};