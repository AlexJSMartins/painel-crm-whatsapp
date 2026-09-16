import React from 'react';
import { ConnectMetaArticle } from './articles/ConnectMetaArticle';
import { CreateTemplateArticle } from './articles/CreateTemplateArticle';
import { CreateContactArticle } from './articles/CreateContactArticle';
import { CreateProductArticle } from './articles/CreateProductArticle';
import { CreateFunnelArticle } from './articles/CreateFunnelArticle';
import { BulkMessageArticle } from './articles/BulkMessageArticle';
import { GeminiApiArticle } from './articles/GeminiApiArticle';

// import { ComoFazerDisparoEmMassa } from './articles/DisparoMassa';

export type Tutorial = {
  id: string;
  category: string;
  title: string;
  content: React.ReactNode;
};

// Se você tiver 100 tutoriais, esse arquivo continuará pequeno e organizado.
export const tutorialsData: Tutorial[] = [
  
  // 1. Conectar Meta (Configurações Iniciais)
  {
    id: 'conectar-meta',
    category: 'Configurações Iniciais',
    title: 'Como conectar seu número na Meta',
    content: <ConnectMetaArticle />, // O conteúdo vem importado!
  }, 

  // ========================================================
  // 2. bloco do Gemini no começo da lista
  // ========================================================
  {
    id: 'chave-api-gemini',
    category: 'Configurações Iniciais',
    title: 'Como conectar a Inteligência Artificial (Gemini)',
    content: <GeminiApiArticle />,
  },
  // ========================================================

  // 3. Criar Contato e Iniciar Conversa
  {
    id: 'criar-contato',
    category: 'Gestão de Leads',
    title: 'Como criar um contato e iniciar conversa',
    content: <CreateContactArticle />,
  },

  // 4. Criar Template de Mensagem (Modelo)
  {
    id: 'criar-template',
    category: 'Modelos de Mensagem',
    title: 'Como criar e aprovar Templates (Modelos)',
    content: <CreateTemplateArticle />,
  },

  {
    id: 'disparo-em-massa',
    category: 'Gestão de Leads',
    title: 'Como fazer Disparos em Massa (Campanhas)',
    content: <BulkMessageArticle />,
  },

  // 5. Criar Produto para a IA vender
  {
    id: 'cadastrar-produto',
    category: 'Gestão e Vendas',
    title: 'Como cadastrar um Produto para a IA vender',
    content: <CreateProductArticle />,
  },

  {
    id: 'criar-funil',
    category: 'Gestão e Vendas',
    title: 'Como criar Funis e Gatilhos Inteligentes',
    content: <CreateFunnelArticle />,
  },

 
];