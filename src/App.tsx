// src/App.tsx (VERSÃO FINAL)
import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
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
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const convsData: Conversation[] = querySnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().userName || doc.id,
        lastMessage: doc.data().history?.slice(-1)[0]?.parts[0]?.text || "Nenhuma mensagem",
        unread: 0,
        lastContact: doc.data().lastContact,
        history: doc.data().history || [],
      }));
      setConversations(convsData);
      if (!selectedConvId && convsData.length > 0) {
        setSelectedConvId(convsData[0].id);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [selectedConvId]);

  const selectedConversation = conversations.find(c => c.id === selectedConvId);

  if (loading) {
    return <div className="flex h-screen w-screen justify-center items-center">Carregando conversas...</div>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      <ContactList
        contacts={conversations}
        selectedContactId={selectedConvId}
        onContactSelect={(id) => {
          setSelectedConvId(id);
          setIsInfoPanelOpen(false); // Fecha o painel ao trocar de conversa
        }}
      />
      
      {selectedConversation && (
        <ChatArea
          contact={selectedConversation}
          messages={selectedConversation?.history.flatMap(h => h.parts.map(p => ({ ...p, role: h.role, timestamp: h.timestamp }))) || []}
          onInfoClick={() => setIsInfoPanelOpen(true)} // 👈 Ligar o botão de info
        />
      )}

      {/* Renderiza o painel de info se estiver aberto E houver uma conversa selecionada */}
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