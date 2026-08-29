import React from 'react';

// Tipos de mídia suportados pelo componente
type MediaType = 'image' | 'gif-video' | 'youtube';

interface TutorialMediaProps {
  type: MediaType;
  src: string;         // Caminho do arquivo ou ID do Youtube
  alt: string;         // Texto alternativo (Obrigatório para SEO)
  caption?: string;    // Legenda opcional abaixo da imagem
  className?: string;  // Classes extras do Tailwind caso queira customizar
}

export const TutorialMedia: React.FC<TutorialMediaProps> = ({ 
  type, 
  src, 
  alt, 
  caption, 
  className = '' 
}) => {
  
  // Renderiza uma imagem otimizada (WebP/PNG)
  if (type === 'image') {
    return (
      <figure className={`my-8 ${className}`}>
        <img
          src={src}
          alt={alt}
          loading="lazy" // Otimização extrema: só baixa quando aparecer na tela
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

  // Renderiza um MP4 se comportando exatamente como um GIF (Leve e rápido)
  if (type === 'gif-video') {
    return (
      <figure className={`my-8 ${className}`}>
        <video
          autoPlay
          loop
          muted
          playsInline // Importante para rodar direto no iOS sem abrir o player do iPhone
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

  // Renderiza um vídeo do YouTube responsivo
  if (type === 'youtube') {
    return (
      <figure className={`my-8 ${className}`}>
        {/* O aspect-video (16:9) garante que não fique com bordas pretas ou quebrado no celular */}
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