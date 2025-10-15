// src/components/ContactInfoPanel.tsx
import React from 'react';
import type { Conversation } from '../types';
import { X, Phone, Mail, Tag } from 'react-feather';
import { ProfilePicture } from './ProfilePicture';

interface ContactInfoPanelProps {
  contact: Conversation;
  onClose: () => void;
}

export const ContactInfoPanel: React.FC<ContactInfoPanelProps> = ({ contact, onClose }) => {
  return (
    <div className="w-96 border-l border-gray-200 bg-white flex flex-col transition-all duration-300">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center space-x-4">
        <button onClick={onClose} className="text-gray-500 hover:text-primary">
          <X size={20} />
        </button>
        <h2 className="font-semibold text-lg text-gray-800">Dados do contato</h2>
      </div>

      {/* Profile Info */}
      <div className="p-6 flex flex-col items-center border-b border-gray-200">
        <ProfilePicture userId={contact.id} className="w-24 h-24 rounded-full object-cover mb-4" />
        <h3 className="font-semibold text-xl text-gray-900">{contact.name}</h3>
        <p className="text-sm text-gray-500 mt-1">Visto por último hoje às 10:55</p>
      </div>

      {/* Details */}
      <div className="p-6 space-y-4 flex-1 overflow-y-auto">
        <div>
          <h4 className="text-xs text-gray-400 font-bold uppercase mb-2">Informações</h4>
          <div className="space-y-3">
            <div className="flex items-center">
              <Phone size={16} className="text-gray-400 mr-3" />
              <span className="text-sm text-gray-700">{contact.id}</span>
            </div>
            <div className="flex items-center">
              <Mail size={16} className="text-gray-400 mr-3" />
              <span className="text-sm text-gray-400 italic">Nenhum e-mail adicionado</span>
            </div>
          </div>
        </div>
        
        <div>
          <h4 className="text-xs text-gray-400 font-bold uppercase mb-2">Tags</h4>
          <div className="flex flex-wrap gap-2">
            <span className="bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full">Lead Novo</span>
            <span className="bg-green-100 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">VIP</span>
          </div>
        </div>
      </div>
    </div>
  );
};