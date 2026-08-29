// src/components/ProfilePicture.tsx
import React from 'react';

interface ProfilePictureProps {
  // 1. Modificado para receber 'src' (URL da foto) e 'name' (para o fallback)
  src: string | null | undefined;
  name: string;
  className?: string;
}

export const ProfilePicture: React.FC<ProfilePictureProps> = ({ src, name, className }) => {
  
  // 2. Removemos todo o 'useState' e 'useEffect' (não busca mais dados)
  
  // 3. Gera um fallback com as duas primeiras letras do nome
  const fallbackUrl = `https://ui-avatars.com/api/?name=${name ? name.substring(0, 2) : '??'}&background=random`;

  return (
    <img
      // 4. Usa o 'src' (profilePic) se ele existir, senão usa o fallback
      src={src || fallbackUrl}
      className={className || "w-12 h-12 rounded-full object-cover"}
      alt="Foto do perfil"
      // Adiciona um 'onError' para o caso da URL da Meta expirar
      onError={(e) => (e.currentTarget.src = fallbackUrl)}
    />
  );
};