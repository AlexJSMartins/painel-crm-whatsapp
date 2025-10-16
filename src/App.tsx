// src/App.tsx (VERSÃO CORRIGIDA E FINAL)

import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from './firebase'; // Verifique o nome do seu arquivo de config
import { ContactList } from './components/ContactList';
import { ChatArea } from './components/ChatArea';
import { ContactInfoPanel } from './components/ContactInfoPanel';
import type { Conversation } from './types';

function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isInfoPanelOpen, setIsInfoPanelOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "conversations"), orderBy("lastContact", "desc"));
    
    // onSnapshot cria um listener em tempo real que se atualiza sozinho
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const convsData: Conversation[] = querySnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().userName || doc.id,
        lastMessage: doc.data().history?.slice(-1)[0]?.parts[0]?.text || "Nenhuma mensagem",
        unread: 0, // Lógica de não lidas a ser implementada
        lastContact: doc.data().lastContact,
        history: doc.data().history || [],
        botStatus: doc.data().botStatus || 'ACTIVE', // Garante um valor padrão
      }));
      
      setConversations(convsData);
      
      // Seleciona a primeira conversa na carga inicial
      if (loading && convsData.length > 0) {
        setSelectedConvId(convsData[0].id);
      }
      setLoading(false);
    });
    
    return () => unsubscribe(); // Limpa o listener ao desmontar o componente
  }, [loading]); // ✅ CORREÇÃO: O array de dependências foi ajustado.

  const selectedConversation = conversations.find(c => c.id === selectedConvId);

  if (loading) {
    return <div className="flex h-screen w-screen justify-center items-center">Carregando...</div>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      <ContactList
        contacts={conversations}
        selectedContactId={selectedConvId}
        onContactSelect={(id) => {
          setSelectedConvId(id);
          setIsInfoPanelOpen(false);
        }}
      />
      
      {selectedConversation && (
        <ChatArea
          contact={selectedConversation}
          messages={selectedConversation?.history.flatMap(h => h.parts.map(p => ({ ...p, role: h.role, timestamp: h.timestamp }))) || []}
          onInfoClick={() => setIsInfoPanelOpen(true)}
        />
      )}

      {isInfoPanelOpen && selectedConversation && (
        <ContactInfoPanel 
          contact={selectedConversation} 
          onClose={() => setIsInfoPanelOpen(false)} 
        />
      )}
    </div>
  )
}

export default App;