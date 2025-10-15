// src/components/ProfilePicture.tsx
import React, { useState, useEffect } from 'react';

interface ProfilePictureProps {
  userId: string;
  className?: string;
}

export const ProfilePicture: React.FC<ProfilePictureProps> = ({ userId, className }) => {
  const [profilePicUrl, setProfilePicUrl] = useState<string | null>(null);
  const fallbackUrl = `https://ui-avatars.com/api/?name=${userId.slice(-2)}&background=random`;

  useEffect(() => {
    // Função para buscar a foto no nosso backend
    const fetchProfilePic = async () => {
      try {
        // ATENÇÃO: Use a URL do seu backend (com ngrok para desenvolvimento)
        const apiUrl = import.meta.env.VITE_BACKEND_API_URL;
        const response = await fetch(`${apiUrl}/contact/${userId}`);
        if (!response.ok) throw new Error('Falha ao buscar');
        const data = await response.json();
        if (data.profile_picture_url) {
          setProfilePicUrl(data.profile_picture_url);
        }
      } catch (error) {
        console.error("Não foi possível carregar a foto do perfil:", error);
      }
    };

    fetchProfilePic();
  }, [userId]); // Executa sempre que o userId mudar

  return (
    <img
      src={profilePicUrl || fallbackUrl}
      className={className || "w-12 h-12 rounded-full object-cover"}
      alt="Foto do perfil"
    />
  );
};