// Src/pages/BulkMessagePage.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
    UploadCloud,
    Send,
    FileText,
    Users,
    CheckCircle2,
    X,
    Smartphone,
    Loader2,
    Trash2,
    UserPlus,
    CheckSquare,
    Search,
    User,
    Type,
    Paperclip,
    ImageIcon,
    FileIcon,
    MessageSquare,
    Plus,
    LinkIcon,
    Video,
    Phone,
    AlertTriangle,
    
} from 'lucide-react';

import { toast } from '../ui/use-toast';
import * as XLSX from 'xlsx'; // Importação do SheetJS
import api from '../services/api';

import { socket } from '../socket';

// --- Interfaces ---

// Interface para as Listas (Tags)
interface ContactList {
    name: string;
    count: number; // Quantidade de contatos na lista
}

// Interface para Templates (suporta estrutura simples ou Meta)
interface Template {
    id: string;
    name: string;
    body?: string; // Texto simples
    components?: any[]; // Estrutura oficial da Meta
    status: string;
}

// Interface para o contato vindo do banco
interface Contact {
    id: string;
    name: string | null;
    waId: string;
}

// Interface para Botão Customizado (Texto Livre)
interface CustomButton {
    type: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER';
    text: string;
    url?: string;
    phoneNumber?: string;
}


export const BulkMessagePage: React.FC = () => {
    // --- States Gerais ---
    const [lists, setLists] = useState<ContactList[]>([]);
    const [templates, setTemplates] = useState<Template[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);

    // States do Formulário de Envio
    const [selectedList, setSelectedList] = useState('');
    const [messageText, setMessageText] = useState('');
    const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>(undefined);
    const [headerText, setHeaderText] = useState('');

    // States de Botões e Variáveis

    const [templateButtonVars, setTemplateButtonVars] = useState<Record<string, string>>({});
    const [variableValues, setVariableValues] = useState<Record<string, string>>({});
    const [templateVars, setTemplateVars] = useState<number[]>([]);
    const [customButtons, setCustomButtons] = useState<CustomButton[]>([]);

    // States para Mídia
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [headerMediaType, setHeaderMediaType] = useState<'IMAGE' | 'VIDEO' | 'DOCUMENT' | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // States Importação Excel
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [importName, setImportName] = useState('');
    const [csvFile, setCsvFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    // States "Criação Manual de Lista" (Novo)
    const [isManualModalOpen, setIsManualModalOpen] = useState(false);
    const [allContacts, setAllContacts] = useState<Contact[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
    const [newListName, setNewListName] = useState('');
    const [isSavingList, setIsSavingList] = useState(false);
    
    // Estado para travar o botão de disparo
    const [isSending, setIsSending] = useState(false);

    // 📊 STATES DO PROGRESSO REAL VIA SOCKET
    const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
    const [currentBatchId, setCurrentBatchId] = useState<string | null>(null);
    const [progressTotal, setProgressTotal] = useState(0);
    const [successCount, setSuccessCount] = useState(0);
    const [failedCount, setFailedCount] = useState(0);
    const isFinished = (successCount + failedCount) === progressTotal && progressTotal > 0;
    const [isProgressMinimized, setIsProgressMinimized] = useState(false);

    // --- Efeitos: Carregar Dados Iniciais ---
    useEffect(() => {
        fetchInitialData();
    }, []);

    // Efeito que "Monta" a mensagem final sempre que os inputs mudam
    useEffect(() => {
        if (selectedTemplateId && templates.length > 0) {
            const template = templates.find(t => t.id === selectedTemplateId);
            if (template) {
                const rawBody = extractBodyFromTemplate(template);
                let finalBody = rawBody;

                // Substitui cada {{n}} pelo valor digitado
                templateVars.forEach(varNum => {
                    const val = variableValues[String(varNum)] || '';
                    // Se for a variável 1 (Nome), no preview colocamos um placeholder visual, 
                    // mas no texto final mantemos {{1}} para o backend processar se não tiver input
                    // Mas aqui vamos substituir visualmente para o messageText
                    if (varNum === 1) {
                        // Mantém {{1}} no texto base, o preview trata visualmente
                        // finalBody = finalBody; 
                    } else {
                        // Substitui {{2}} pelo valor. Se vazio, mantém {{2}} para não quebrar
                        finalBody = finalBody.replace(`{{${varNum}}}`, val || `{{${varNum}}}`);
                    }
                });
                setMessageText(finalBody);
            }
        }
    }, [variableValues, selectedTemplateId, templateVars]);

    const fetchInitialData = async () => {
        try {
            setIsLoadingData(true);

            const [listsRes, templatesRes] = await Promise.all([
                api.get('/contact/lists'),
                api.get('/templates')
            ]);

            // TRATAMENTO DAS LISTAS
            // Se o backend retornar apenas strings ['Tag1', 'Tag2'], transformamos em objetos
            // Se você atualizar o backend para retornar { name, count }, o código já aceita.
            const formattedLists = (listsRes.data || []).map((item: any) => {
                if (typeof item === 'string') {
                    // Mock de contagem se o back não enviar, ou 0
                    return { name: item, count: 0 };
                }
                return item; // Já é objeto { name, count }
            });

            setLists(formattedLists);
            setTemplates(templatesRes.data || []);
        } catch (error) {
            console.error("Erro ao carregar dados:", error);
            toast({
                title: "Erro de Conexão",
                description: "Não foi possível carregar listas ou templates.",
                variant: "destructive"
            });
        } finally {
            setIsLoadingData(false);
        }
    };

    // --- Efeito: Escutar Progresso Real via Socket ---
    useEffect(() => {
        if (!currentBatchId) return;

        // Se o socket não estiver conectado, conecte-o
        if (!socket.connected) socket.connect();

        const eventName = `campaign_progress_${currentBatchId}`;

        const handleProgress = (data: { status: 'success' | 'failed' }) => {
            if (data.status === 'success') {
                setSuccessCount(prev => prev + 1);
            } else {
                setFailedCount(prev => prev + 1);
            }
        };

        socket.on(eventName, handleProgress);

        return () => {
            socket.off(eventName, handleProgress);
        };
    }, [currentBatchId]);



    // --- Função para buscar TODOS os contatos para o seletor ---
    const handleOpenManualPicker = async () => {
        setIsManualModalOpen(true);
        setSearchTerm('');
        setSelectedContactIds([]);
        setNewListName('');

        try {
            // Reutiliza o endpoint findAll existente (ou crie um mais leve se tiver muitos dados)
            const res = await api.get('/contact');
            setAllContacts(res.data || []);
        } catch (error) {
            toast({ title: "Erro", description: "Não foi possível carregar seus contatos.", variant: "destructive" });
        }
    };

    // --- Helpers ---

    // Função para extrair o texto do Template (seja JSON da Meta ou String simples)
    const extractBodyFromTemplate = (template: Template): string => {
        if (template.body) return template.body;
        if (template.components && Array.isArray(template.components)) {
            const bodyComponent = template.components.find((c: any) => c.type === 'BODY');
            return bodyComponent?.text || "";
        }
        return "";
    };

    const extractButtonsFromTemplate = (template: Template) => {
        const btnComp = template.components?.find((c: any) => c.type === 'BUTTONS');
        return btnComp?.buttons || [];
    };

    const formatMessagePreview = (text: string) => {
        if (!text) return '';
        let formatted = text.replace(/\n/g, '<br/>');
        // Substitui visualmente o {{1}} por Negrito
        formatted = formatted.split('{{1}}').join('<b>João Silva</b>');
        return formatted;
    };

    // Função para formatar o visual do status no Select
    const getTemplateLabel = (template: Template) => {
        const statusIcons: Record<string, string> = {
            'APPROVED': '✅',
            'PENDING': '⏳',
            'REJECTED': '🚫',
            'DRAFT': '📝',
            'PAUSED': '⏸️',
            'DISABLED': 'cx'
        };

        const statusNames: Record<string, string> = {
            'APPROVED': 'Aprovado',
            'PENDING': 'Em Análise',
            'REJECTED': 'Rejeitado',
            'DRAFT': 'Rascunho',
            'PAUSED': 'Pausado',
            'DISABLED': 'Desativado'
        };

        const icon = statusIcons[template.status] || '❓';
        const label = statusNames[template.status] || template.status;

        return `${icon} ${template.name} - ${label}`;
    };

    // --- Filtro de Contatos (Busca Local) ---
    const filteredContacts = allContacts.filter(c =>
        (c.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        c.waId.includes(searchTerm)
    );

    // --- Handlers de Seleção ---
    const toggleSelectContact = (id: string) => {
        setSelectedContactIds(prev =>
            prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedContactIds.length === filteredContacts.length) {
            setSelectedContactIds([]); // Desmarcar tudo
        } else {
            setSelectedContactIds(filteredContacts.map(c => c.id)); // Marcar visíveis
        }
    };

    // --- Salvar Lista Manual ---
    const handleSaveManualList = async () => {
        if (!newListName.trim() || selectedContactIds.length === 0) {
            toast({ title: "Atenção", description: "Dê um nome para a lista e selecione pelo menos um contato.", variant: "destructive" });
            return;
        }

        setIsSavingList(true);
        try {
            await api.post('/contact/bulk-tag', {
                contactIds: selectedContactIds,
                tag: newListName
            });

            toast({ title: "Sucesso!", description: `Lista "${newListName}" criada com ${selectedContactIds.length} contatos.` });

            // Atualiza Listas e Fecha Modal
            fetchInitialData();
            setIsManualModalOpen(false);
        } catch (error) {
            toast({ title: "Erro", description: "Falha ao criar lista.", variant: "destructive" });
        } finally {
            setIsSavingList(false);
        }
    };

    // --- Handlers ---

    const handleTemplateSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const templateId = e.target.value;

        if (!templateId) {
            setSelectedTemplateId(undefined);
            setMessageText("");// Limpa a mensagem
            setHeaderText(""); // Limpa o header
            setTemplateVars([]);// Limpa as variáveis
            setVariableValues({});// Limpa os valores
            setHeaderMediaType(null);// Limpa o tipo de mídia
            setSelectedFile(null);// Limpa o arquivo selecionado
            setTemplateButtonVars({});// Limpa os botões dinâmicos
            return;
        }

        const template = templates.find(t => t.id === templateId);
        if (template) {
            setSelectedTemplateId(template.id);
            const rawText = extractBodyFromTemplate(template);
            const matches = rawText.match(/{{\d+}}/g);
            setTemplateVars(matches ? Array.from(new Set(matches.map(m => parseInt(m.replace(/\D/g, ''))))).sort((a, b) => a - b) : []);
            
            // Detecta Header do Template (Texto ou Mídia)
            const header = template.components?.find((c: any) => c.type === 'HEADER');
            if (header?.format === 'TEXT') {
                setHeaderText(header.text); // Preenche se for texto fixo
                setHeaderMediaType(null);
            } else if (header && ['IMAGE', 'VIDEO', 'DOCUMENT'].includes(header.format)) {
                setHeaderMediaType(header.format);
                setHeaderText('');
            } else {
                setHeaderMediaType(null);
                setHeaderText('');
            }
            
            setMessageText(rawText);
            setVariableValues({});
            setTemplateButtonVars({});
            setSelectedFile(null);
        }
    };

    // --- Lógica de Botões Customizados (Texto Livre) ---
    const addCustomButton = () => {
        if (customButtons.length >= 3) return toast({ title: "Limite atingido", description: "Máximo 3 botões permitidos." });
        // Força type QUICK_REPLY sempre
        setCustomButtons([...customButtons, { type: 'QUICK_REPLY', text: '' }]);
    };

    const updateCustomButton = (index: number, field: keyof CustomButton, value: string) => {
        const updated = [...customButtons];
        (updated[index] as any)[field] = value;
        setCustomButtons(updated);
    };

    const removeCustomButton = (index: number) => {
        setCustomButtons(customButtons.filter((_, i) => i !== index));
    };

    const handleVariableChange = (varNum: number, value: string) => {
        setVariableValues(prev => ({
            ...prev,
            [String(varNum)]: value
        }));
    };

   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            if (!selectedTemplateId) {
                if (file.type.startsWith('image/')) setHeaderMediaType('IMAGE');
                else if (file.type.startsWith('video/')) setHeaderMediaType('VIDEO');
                else setHeaderMediaType('DOCUMENT');
                // Se adicionar mídia, remove o header de texto (regra da Meta)
                setHeaderText('');
            }
        }
    };

    // Handler para remover a mídia e reabilitar o texto
    const handleRemoveFile = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedFile(null);
        if (!selectedTemplateId) setHeaderMediaType(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile || !importName) return;
    setIsUploading(true);
    setUploadProgress(10);

    const reader = new FileReader();
    reader.onload = async (evt) => {
        try {
            // 1. ALTERADO: Agora é um 'array' em vez de 'binary'
            const wb = XLSX.read(evt.target?.result, { type: 'array' }); 
            
            const data = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
            const contacts = data.map((row: any) => {
                const norm: any = {};
                Object.keys(row).forEach(key => norm[key.toLowerCase().trim()] = row[key]);
                let phone = norm.phone || norm.telefone || norm.whatsapp || norm.celular || norm.numero;
                if (phone) phone = String(phone).replace(/\D/g, '');
                return { waId: phone, name: norm.name || norm.nome || "Sem Nome" };
            }).filter((c: any) => c.waId && c.waId.length >= 10);

            await api.post('/contact/import', { contacts, listName: importName });
            toast({ title: "Sucesso!", description: "Contatos importados." });
            fetchInitialData();
            setIsImportModalOpen(false);
        } catch (error) {
            toast({ title: "Erro", description: "Falha na importação.", variant: "destructive" });
        } finally {
            setIsUploading(false);
        }
    };

    // 2. ALTERADO: Usando o readAsArrayBuffer para evitar o aviso de deprecated
    reader.readAsArrayBuffer(csvFile); 
};

    const handleSendCampaign = async () => {
        if (!selectedList || !messageText) return toast({ title: "Atenção", description: "Selecione lista e mensagem." });
        if (selectedTemplateId && headerMediaType && !selectedFile) return toast({ title: "Arquivo Ausente", description: `Anexe um arquivo de ${headerMediaType}.` });

        setIsSending(true);
        try {
            const formData = new FormData();
            formData.append('listName', selectedList);
            formData.append('message', messageText);
            
            // Envia o cabeçalho APENAS se não houver mídia selecionada
            // A API não aceita Header Texto + Header Mídia ao mesmo tempo
            if (headerText && !selectedFile && !headerMediaType) {
                formData.append('headerText', headerText);
            }

            if (selectedTemplateId) {
                formData.append('templateId', selectedTemplateId);
                formData.append('variables', JSON.stringify({ body: variableValues, buttons: templateButtonVars }));
            } else {
                formData.append('customButtons', JSON.stringify(customButtons));
                if (headerMediaType) formData.append('mediaType', headerMediaType);
            }
            if (selectedFile) formData.append('file', selectedFile);

            const response = await api.post('/campaign/send', formData);
            const { batchId, count } = response.data; // Puxamos os dados do backend!

            toast({ title: "Disparo Iniciado!", className: "bg-green-600 text-white" });

            // Inicia o Modal de Progresso com Dados Reais
            if (count > 0 && batchId) {
                setProgressTotal(count);
                setSuccessCount(0);
                setFailedCount(0);
                setCurrentBatchId(batchId);
                setIsProgressModalOpen(true);
            }
            

            // Limpa o formulário após o envio
            setMessageText(''); 
            setHeaderText(''); 
            setSelectedList(''); 
            setSelectedTemplateId(undefined); 
            setSelectedFile(null); 
            setHeaderMediaType(null); 
            setCustomButtons([]);
        } catch (e) { toast({ title: "Falha no disparo.", variant: "destructive" }); } finally { setIsSending(false); }
    };

    const currentTemplate = templates.find(t => t.id === selectedTemplateId);
    const templateButtons = currentTemplate ? extractButtonsFromTemplate(currentTemplate) : [];

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8 pb-20">

            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Disparos em Massa</h1>
                    <p className="text-text-secondary text-sm">Crie listas, escolha templates e dispare campanhas.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={handleOpenManualPicker} className="btn-secondary bg-surface border border-border shadow-sm hover:shadow-md">
                        <UserPlus size={18} /> Selecionar Contatos
                    </button>
                    <button onClick={() => setIsImportModalOpen(true)} className="btn-primary shadow-lg hover:shadow-saas-primary/25">
                        <UploadCloud size={18} /> Importar Planilha
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* ESQUERDA: Configuração */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm relative overflow-hidden">
                        {isLoadingData && <div className="absolute inset-0 bg-surface/80 flex items-center justify-center z-10 backdrop-blur-sm"><Loader2 className="animate-spin text-saas-primary" size={40} /></div>}

                        <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2 pb-4 border-b border-border">
                            <Send size={20} className="text-saas-primary" /> Configurar Campanha
                        </h3>

                        <div className="space-y-6">
                            {/* 1. Selecionar Lista */}
                            <div>
                                <label className="input-label">1. Para quem vamos enviar? (Lista)</label>
                                <div className="relative group">
                                    <select
                                        className="input-field appearance-none cursor-pointer"
                                        value={selectedList}
                                        onChange={(e) => setSelectedList(e.target.value)}
                                        disabled={lists.length === 0}
                                    >
                                        <option value="">{lists.length === 0 ? "Nenhuma lista encontrada" : "Selecione uma lista..."}</option>
                                        {lists.map((list, idx) => (<option key={idx} value={list.name}>{list.name} ({list.count} contatos)</option>))}
                                    </select>
                                    <Users size={18} className="absolute right-3 top-3 text-text-secondary pointer-events-none" />
                                </div>
                            </div>

                            {/* 2. Selecionar Template */}
                            <div>
                                <label className="input-label">2. Usar um modelo pronto? (Opcional)</label>
                                <div className="relative"><select className="input-field appearance-none" onChange={handleTemplateSelect} value={selectedTemplateId || ''}>
                                    <option value="">Não, vou escrever texto livre...</option>
                                    {templates.map(t => (
                                        <option key={t.id} value={t.id} disabled={t.status !== 'APPROVED'} className={t.status !== 'APPROVED' ? 'text-gray-400' : ''}>
                                            {getTemplateLabel(t)}
                                        </option>

                                    ))}

                                </select><FileText size={18} className="absolute right-3 top-3 text-text-secondary pointer-events-none" />
                                </div>
                            </div>

                            {/* NOVO: SELETOR DE MÍDIA DINÂMICO */}
                            {(headerMediaType || !selectedTemplateId) && (
                                <div className="bg-saas-primary/5 border border-saas-primary/20 p-4 rounded-xl space-y-3 animate-in fade-in zoom-in-95 duration-300">
                                    <label className="text-sm font-bold text-saas-primary flex items-center gap-2">
                                        <Paperclip size={16} /> Anexar {headerMediaType === 'IMAGE' ? 'Imagem' : headerMediaType === 'VIDEO' ? 'Vídeo' : 'Mídia (Img/Video/Doc)'}
                                    </label>

                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        className={`group relative border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-all ${selectedFile ? 'border-green-500 bg-green-50/10' : 'hover:border-saas-primary hover:bg-saas-primary/5'}`}
                                    >
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                            className="hidden"
                                            // Se for template, restringe. Se for livre, aceita tudo.
                                            accept={headerMediaType === 'IMAGE' ? 'image/*' : headerMediaType === 'VIDEO' ? 'video/*' : 'image/*,video/*,.pdf,.doc,.docx'}
                                        />

                                        {selectedFile ? (
                                            <>
                                                <button onClick={handleRemoveFile} className="absolute top-2 right-2 p-1.5 bg-white border border-red-200 text-red-500 rounded-full hover:bg-red-50 shadow-sm z-10"><Trash2 size={16} /></button>
                                                <CheckCircle2 size={32} className="text-green-500 mb-2" /><p className="text-sm font-medium text-center truncate w-full">{selectedFile.name}</p>
                                            </>
                                        ) : (
                                            <>
                                                {headerMediaType === 'VIDEO' ? <Video size={32} className="text-saas-primary/50 mb-2 group-hover:scale-110" /> : <ImageIcon size={32} className="text-saas-primary/50 mb-2 group-hover:scale-110" />}
                                                <p className="text-sm font-medium text-text-secondary">Clique para carregar</p>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* 3. Área de Conteúdo */}
                            <div className="space-y-4">
                                <label className="input-label font-bold text-xs uppercase tracking-wider">3. Conteúdo da Mensagem</label>
                                
                                 {/* NOVO: CAMPO DE TÍTULO (HEADER EM TEXTO) */}
                                {!selectedTemplateId && !headerMediaType && (
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-text-secondary mb-1 block">Título da Mensagem (Opcional)</label>
                                        <input 
                                            type="text" 
                                            className="input-field font-bold" 
                                            placeholder="Ex: Oferta Relâmpago" 
                                            value={headerText} 
                                            onChange={(e) => setHeaderText(e.target.value)} 
                                        />
                                    </div>
                                )}
                                {selectedTemplateId && !headerMediaType && headerText && (
                                     <div className="space-y-1 opacity-70 pointer-events-none">
                                        <label className="text-xs font-bold text-text-secondary mb-1 block">Título (Fixo do Template)</label>
                                        <input type="text" className="input-field font-bold bg-gray-50" value={headerText} readOnly />
                                    </div>
                                )}
                                
                                
                                
                                {selectedTemplateId ? (
                                    <div className="space-y-4 bg-bg-page/50 p-4 rounded-xl border border-border">
                                        <div className="flex items-center gap-2 text-sm text-saas-primary font-bold mb-2">
                                            <CheckCircle2 size={16} /> Template Ativo
                                        </div>
                                        <div className="grid gap-4">
                                            <div className="bg-bg-page/50 p-4 rounded-xl border border-border space-y-4">
                                                {templateVars.map(varNum => (
                                                    <div key={varNum}>
                                                        <label className="text-xs font-bold uppercase text-text-secondary mb-1 block">
                                                            Variável {`{{${varNum}}}`}
                                                            {varNum === 1 && <span className="ml-2 text-saas-primary">(Nome Automático)</span>}
                                                        </label>
                                                        {varNum === 1 ? (
                                                            <div className="relative">
                                                                <input type="text" className="input-field bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-not-allowed border-dashed" value="Nome do Cliente (Automático)" disabled />
                                                                <User size={16} className="absolute right-3 top-3 text-gray-400" />
                                                            </div>
                                                        ) : (
                                                            <div className="relative">
                                                                <input type="text" className="input-field border-saas-primary/30 focus:border-saas-primary" placeholder="Digite o conteúdo..." value={variableValues[String(varNum)] || ''} onChange={(e) => handleVariableChange(varNum, e.target.value)} />
                                                                <Type size={16} className="absolute right-3 top-3 text-saas-primary/50" />
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                            {templateButtons.length > 0 && (
                                                <div className="bg-saas-primary/5 border border-saas-primary/20 p-4 rounded-xl space-y-3">
                                                    <p className="text-xs font-bold text-saas-primary uppercase flex items-center gap-2"><Smartphone size={14} /> Links Dinâmicos</p>
                                                    {templateButtons.map((btn: any, idx: number) => (
                                                        <div key={idx} className="p-3 bg-white border border-border rounded-lg shadow-sm">
                                                            <div className="flex justify-between items-center mb-2">
                                                                <span className="text-[10px] font-bold px-2 py-0.5 bg-saas-primary/10 text-saas-primary rounded uppercase">{btn.type}</span>
                                                                <span className="text-sm font-medium">{btn.text}</span>
                                                            </div>
                                                            {btn.type === 'URL' && btn.url?.includes('{{1}}') && (
                                                                <div className="relative">
                                                                    <LinkIcon size={14} className="absolute left-3 top-2.5 text-text-secondary" />
                                                                    <input
                                                                        type="text"
                                                                        className="input-field text-sm pl-8"
                                                                        placeholder="Final do link (ex: oferta-verao)"
                                                                        onChange={(e) => setTemplateButtonVars(prev => ({ ...prev, [String(idx)]: e.target.value }))}
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <textarea className="input-field min-h-[150px] p-4" placeholder="Escreva sua mensagem aqui..." value={messageText} onChange={(e) => setMessageText(e.target.value)} />

                                        
                                        {/* CRIAÇÃO DE BOTÕES PERSONALIZADOS (TEXTO LIVRE) */}
                                        <div className="bg-page p-4 rounded-xl border-2 border-dashed border-border">
                                            <div className="flex justify-between items-center mb-4">
                                                <p className="text-sm font-bold flex items-center gap-2 text-text-primary">
                                                    <MessageSquare size={16} /> Botões de Resposta Rápida
                                                </p>
                                                <span className="text-[10px] text-text-secondary bg-surface border px-2 py-1 rounded-full">
                                                    {customButtons.length}/3
                                                </span>
                                            </div>
                                            
                                            <div className="space-y-3">
                                                {customButtons.map((btn, idx) => (
                                                    <div key={idx} className="p-3 border border-border rounded-lg bg-surface animate-in slide-in-from-left-2 shadow-sm flex gap-2 items-center">
                                                        
                                                        {/* Ícone fixo indicando que é Resposta */}
                                                        <div className="bg-saas-primary/10 p-2 rounded text-saas-primary">
                                                            <MessageSquare size={16} />
                                                        </div>

                                                        <input 
                                                            type="text" 
                                                            className="input-field flex-1 text-sm h-9" 
                                                            placeholder="Opção (ex: Sim, quero)" 
                                                            maxLength={20} // Limite da Meta para botões
                                                            value={btn.text} 
                                                            onChange={(e) => updateCustomButton(idx, 'text', e.target.value)} 
                                                        />

                                                        <button 
                                                            onClick={() => removeCustomButton(idx)} 
                                                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                ))}

                                                {customButtons.length < 3 && (
                                                    <button 
                                                        onClick={addCustomButton} 
                                                        className="btn-secondary w-full py-3 border-dashed border-2 text-xs flex justify-center items-center gap-2 hover:bg-saas-primary/5 hover:border-saas-primary/30 transition-all"
                                                    >
                                                        <Plus size={16} /> Adicionar Opção
                                                    </button>
                                                )}
                                                
                                                {customButtons.length > 0 && (
                                                    <p className="text-[10px] text-text-secondary text-center mt-2 italic">
                                                        O cliente poderá clicar nestas opções para responder.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-border flex justify-end">
                            <button
                                onClick={handleSendCampaign}
                                className="btn-primary w-full md:w-auto text-base py-3 px-8 shadow-lg transition-all"
                                disabled={!selectedList || !messageText || isSending}
                            >
                                {isSending ? <><Loader2 size={18} className="animate-spin mr-2" /> Enviando...</> : <><Send size={18} className="mr-2" /> Confirmar e Disparar</>}
                            </button>
                        </div>
                    </div>
                </div>

                {/* DIREITA: Preview Mobile */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24">
                        <div className="flex items-center justify-between mb-4 px-2">
                            <span className="text-xs font-bold uppercase text-text-secondary tracking-widest">Preview Real</span>
                            <Smartphone size={18} className="text-text-secondary" />
                        </div>
                        <div className="relative mx-auto border-gray-900 bg-gray-900 border-[12px] rounded-[2.5rem] h-[600px] w-[300px] shadow-2xl overflow-hidden">
                            <div className="w-full h-full bg-[#e5ddd5] dark:bg-[#0b141a] flex flex-col relative">
                                <div className="bg-[#075E54] p-3 flex items-center gap-3 text-white">
                                    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center font-bold text-xs text-gray-600">S</div>
                                    <div className="flex flex-col"><span className="text-sm font-bold">Sua Empresa</span><span className="text-[10px]">online</span></div>
                                </div>
                                <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-2" style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: '300px' }}>
                                    {(messageText || selectedFile || headerText) && (
                                        <div className="flex flex-col self-end max-w-[95%] animate-in fade-in slide-in-from-bottom-2">
                                            <div className="bg-[#E7FFDB] dark:bg-[#056162] p-2 rounded-lg rounded-tr-none shadow-sm text-[13px] text-black dark:text-white">
                                                {/* PREVIEW MÍDIA */}
                                                {selectedFile && (
                                                    <div className="mb-2 rounded overflow-hidden">
                                                        {selectedFile.type.includes('image') ? <img src={URL.createObjectURL(selectedFile)} alt="P" className="w-full h-32 object-cover" /> : <div className="p-3 flex items-center gap-3 bg-white/50 rounded"><FileIcon size={24} className="text-saas-primary"/><span className="text-[11px] truncate">{selectedFile.name}</span></div>}
                                                    </div>
                                                )}
                                                
                                                {/* PREVIEW TÍTULO (HEADER TEXT) */}
                                                {headerText && <p className="font-bold text-sm mb-1">{headerText}</p>}

                                                {/* PREVIEW CORPO */}
                                                <span dangerouslySetInnerHTML={{ __html: formatMessagePreview(messageText) }} />
                                                <div className="text-[9px] text-right opacity-40 mt-1 flex justify-end gap-1">12:00 <CheckCircle2 size={10} className="text-[#53bdeb]" /></div>
                                            </div>
                                            
                                            {/* PREVIEW BOTÕES */}
                                            {(selectedTemplateId ? templateButtons : customButtons).map((btn: any, idx: number) => (
                                                <div key={idx} className="mt-1 bg-white dark:bg-[#202c33] py-2.5 text-center rounded-lg text-[13px] text-[#00a884] font-bold shadow-sm border border-black/5 flex items-center justify-center gap-2">
                                                    {btn.type === 'URL' ? <LinkIcon size={14} /> : btn.type === 'PHONE_NUMBER' ? <Phone size={14}/> : <MessageSquare size={14} />} {btn.text || 'Botão'}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- LISTA DE CONTATOS (RODAPÉ) --- */}
            <div className="mt-8">
                <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
                    <Users size={20} className="text-saas-primary" />
                    Minhas Listas Salvas
                </h2>

                <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-text-secondary uppercase bg-bg-page/50 border-b border-border">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Nome da Lista (Tag)</th>
                                    <th className="px-6 py-4 font-bold">Quantidade de Contatos</th>
                                    <th className="px-6 py-4 text-right font-bold">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {lists.length === 0 ? (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-12 text-center text-text-secondary">
                                            <div className="flex flex-col items-center gap-2">
                                                <Users size={32} className="opacity-20" />
                                                <p>Nenhuma lista encontrada.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    lists.map((list, idx) => (
                                        <tr key={idx} className="hover:bg-bg-page/50 transition-colors group">
                                            <td className="px-6 py-4 font-medium text-text-primary flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-saas-secondary/10 text-saas-secondary flex items-center justify-center font-bold text-xs">
                                                    {list.name.charAt(0).toUpperCase()}
                                                </div>
                                                {list.name}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                                    {list.count > 0 ? list.count : '0'} contatos
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => setSelectedList(list.name)}
                                                        className="p-2 text-text-secondary hover:text-saas-primary hover:bg-saas-primary/10 rounded-lg transition-colors"
                                                        title="Usar esta lista"
                                                    >
                                                        <Send size={16} />
                                                    </button>
                                                    <button className="p-2 text-text-secondary hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors" title="Excluir (Em breve)">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* MODAIS */}
            {isManualModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-surface rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
                        <div className="flex items-center justify-between p-5 border-b border-border">
                            <h3 className="font-bold flex items-center gap-2"><CheckSquare size={18} /> Selecionar Contatos</h3>
                            <button onClick={() => setIsManualModalOpen(false)}><X size={20} /></button>
                        </div>
                        <div className="p-6 flex-1 overflow-y-auto">
                            <div className="relative mb-4"><Search size={16} className="absolute left-3 top-3 text-text-secondary" /><input type="text" className="input-field pl-9" placeholder="Pesquisar por nome ou número..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
                            <table className="w-full text-sm">
                                <thead className="text-xs uppercase text-text-secondary"><tr className="border-b border-border"><th className="pb-2 text-left"><input type="checkbox" className="rounded" onChange={toggleSelectAll} checked={filteredContacts.length > 0 && selectedContactIds.length === filteredContacts.length} /></th><th className="pb-2 text-left">Nome</th><th className="pb-2 text-left">WhatsApp</th></tr></thead>
                                <tbody>
                                    {filteredContacts.map(c => (
                                        <tr key={c.id} className="border-b border-border last:border-0 cursor-pointer hover:bg-page/50" onClick={() => toggleSelectContact(c.id)}>
                                            <td className="py-3"><input type="checkbox" className="rounded" checked={selectedContactIds.includes(c.id)} readOnly /></td>
                                            <td className="py-3 font-medium">{c.name || 'Sem Nome'}</td><td className="py-3 text-text-secondary">{c.waId}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-5 border-t border-border flex justify-between items-center bg-page/30">
                            <span className="text-sm font-bold text-saas-primary">{selectedContactIds.length} selecionados</span>
                            <div className="flex gap-2"><input type="text" className="input-field py-1 text-sm w-48" placeholder="Nome da lista..." value={newListName} onChange={(e) => setNewListName(e.target.value)} /><button onClick={handleSaveManualList} className="btn-primary px-4 py-2" disabled={isSavingList || selectedContactIds.length === 0 || !newListName}>Salvar</button></div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL DE IMPORTAÇÃO DE   --- */}
            {isImportModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-surface rounded-2xl shadow-2xl w-full max-w-md border border-border animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-5 border-b border-border">
                            <h3 className="text-lg font-bold text-text-primary">Nova Importação</h3>
                            <button
                                onClick={() => !isUploading && setIsImportModalOpen(false)}
                                className="text-text-secondary hover:text-text-primary disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleImportSubmit} className="p-6 space-y-5">
                            <div>
                                <label className="input-label">Nome da Lista (Tag)</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="Ex: Clientes Dezembro"
                                    value={importName}
                                    onChange={(e) => setImportName(e.target.value)}
                                    disabled={isUploading}
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="input-label">Arquivo (Excel ou CSV)</label>
                                <div className={`border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all duration-200 relative group ${!isUploading && 'hover:border-saas-primary hover:bg-saas-primary/5 cursor-pointer'}`}>
                                    <input
                                        type="file"
                                        accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                                        className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                        onChange={(e) => setCsvFile(e.target.files ? e.target.files[0] : null)}
                                        disabled={isUploading}
                                    />
                                    <div className={`bg-bg-page p-3 rounded-full mb-3 ${isUploading ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'}`}>
                                        <UploadCloud size={24} className="text-saas-primary" />
                                    </div>
                                    <p className="text-sm font-medium text-text-primary">
                                        {csvFile ? <span className="text-saas-primary font-bold">{csvFile.name}</span> : 'Clique ou arraste seu arquivo'}
                                    </p>
                                    <p className="text-xs text-text-secondary mt-1">Suporta .xlsx e .csv</p>
                                </div>
                            </div>

                            {isUploading && (
                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs text-text-secondary">
                                        <span>Processando...</span>
                                        <span>{uploadProgress}%</span>
                                    </div>
                                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                                        <div className="bg-saas-primary h-full rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setIsImportModalOpen(false)} className="btn-secondary flex-1" disabled={isUploading}>
                                    Cancelar
                                </button>
                                <button type="submit" disabled={isUploading || !importName || !csvFile} className="btn-primary flex-1">
                                    {isUploading ? <><Loader2 className="animate-spin" size={16} /> Salvando...</> : 'Salvar Lista'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- NOVO: MODAL CRIAÇÃO MANUAL (SELETOR) --- */}
            {isManualModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-surface rounded-2xl shadow-2xl w-full max-w-2xl border border-border animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">

                        {/* Header Modal */}
                        <div className="flex items-center justify-between p-5 border-b border-border">
                            <div>
                                <h3 className="text-lg font-bold text-text-primary">Selecionar Contatos</h3>
                                <p className="text-xs text-text-secondary">Selecione contatos existentes para criar uma nova lista.</p>
                            </div>
                            <button onClick={() => setIsManualModalOpen(false)} className="text-text-secondary hover:text-text-primary">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Corpo Modal (Scrollável) */}
                        <div className="flex-1 overflow-hidden flex flex-col p-6 gap-4">

                            {/* Inputs de Controle */}
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex-1">
                                    <label className="input-label">Nome da Nova Lista (Tag)</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            className="input-field pl-9"
                                            placeholder="Ex: Clientes VIP Manual"
                                            value={newListName}
                                            onChange={(e) => setNewListName(e.target.value)}
                                        />
                                        <CheckSquare size={16} className="absolute left-3 top-3 text-text-secondary" />
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <label className="input-label">Pesquisar Contato</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            className="input-field pl-9"
                                            placeholder="Nome ou telefone..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                        <Search size={16} className="absolute left-3 top-3 text-text-secondary" />
                                    </div>
                                </div>
                            </div>

                            {/* Tabela de Seleção */}
                            <div className="border border-border rounded-xl overflow-hidden flex-1 overflow-y-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-bg-page/50 text-text-secondary text-xs uppercase sticky top-0 z-10 border-b border-border">
                                        <tr>
                                            <th className="px-4 py-3 w-10">
                                                <input
                                                    type="checkbox"
                                                    className="rounded border-gray-300 text-saas-primary focus:ring-saas-primary"
                                                    checked={filteredContacts.length > 0 && selectedContactIds.length === filteredContacts.length}
                                                    onChange={toggleSelectAll}
                                                />
                                            </th>
                                            <th className="px-4 py-3">Nome</th>
                                            <th className="px-4 py-3">Telefone (WA ID)</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredContacts.length === 0 ? (
                                            <tr>
                                                <td colSpan={3} className="p-8 text-center text-text-secondary">Nenhum contato encontrado.</td>
                                            </tr>
                                        ) : (
                                            filteredContacts.map(contact => (
                                                <tr
                                                    key={contact.id}
                                                    className={`hover:bg-bg-page/50 cursor-pointer transition-colors ${selectedContactIds.includes(contact.id) ? 'bg-saas-primary/5' : ''}`}
                                                    onClick={() => toggleSelectContact(contact.id)}
                                                >
                                                    <td className="px-4 py-3">
                                                        <input
                                                            type="checkbox"
                                                            className="rounded border-gray-300 text-saas-primary focus:ring-saas-primary pointer-events-none"
                                                            checked={selectedContactIds.includes(contact.id)}
                                                            readOnly
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3 font-medium text-text-primary">{contact.name || 'Sem Nome'}</td>
                                                    <td className="px-4 py-3 text-text-secondary font-mono text-xs">{contact.waId}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Footer Modal */}
                        <div className="p-5 border-t border-border bg-bg-page/30 flex justify-between items-center">
                            <span className="text-sm font-medium text-text-primary">
                                {selectedContactIds.length} contatos selecionados
                            </span>

                            <div className="flex gap-3">
                                <button onClick={() => setIsManualModalOpen(false)} className="btn-secondary">Cancelar</button>
                                <button
                                    onClick={handleSaveManualList}
                                    className="btn-primary"
                                    disabled={isSavingList || selectedContactIds.length === 0 || !newListName}
                                >
                                    {isSavingList ? <><Loader2 className="animate-spin" size={16} /> Salvando...</> : 'Criar Lista'}
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            )}

            {/* MODAL: PROGRESSO REAL DO DISPARO EM MASSA */}
            {isProgressModalOpen && !isProgressMinimized && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
                    <div className="bg-surface w-full max-w-md rounded-2xl shadow-2xl border border-border p-6 flex flex-col items-center relative overflow-hidden">
                        
                        <div className="mb-4 relative">
                            {!isFinished ? (
                                <div className="w-16 h-16 bg-saas-primary/10 text-saas-primary rounded-full flex items-center justify-center animate-spin-slow">
                                    <Loader2 size={32} />
                                </div>
                            ) : (
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                    <CheckCircle2 size={32} />
                                </div>
                            )}
                        </div>

                        <h2 className="text-xl font-bold text-text-primary mb-1">
                            {!isFinished ? "Processando Fila..." : "Envio Concluído!"}
                        </h2>
                        
                        <p className="text-sm text-text-secondary text-center mb-4">
                            {!isFinished 
                                ? "Seus contatos estão recebendo a mensagem com delay de segurança." 
                                : "Todas as mensagens passaram pelo processamento da fila!"}
                        </p>

                        {/* ALERTA VISUAL AO FECHAR O MODAL */}
                        {!isFinished && (
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700/50 p-3 rounded-xl mb-5 w-full flex items-start gap-3">
                                <AlertTriangle size={18} className="text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
                                <p className="text-xs text-yellow-800 dark:text-yellow-200 leading-relaxed">
                                    O envio continuará em segundo plano. Se desejar, você pode <b>minimizar</b> esta tela e continuar usando o sistema.
                                </p>
                            </div>
                        )}

                        {/* Barra de Progresso Real */}
                        <div className="w-full mb-2">
                            <div className="flex justify-between text-xs font-bold text-text-secondary mb-2">
                                <span>Progresso Geral</span>
                                <span className={!isFinished ? "text-saas-primary" : "text-green-500"}>
                                    {Math.round(((successCount + failedCount) / progressTotal) * 100)}%
                                </span>
                            </div>
                            <div className="h-3 w-full bg-page rounded-full overflow-hidden border border-border">
                                <div 
                                    className={`h-full transition-all duration-500 ease-out ${!isFinished ? 'bg-saas-primary' : 'bg-green-500'}`}
                                    style={{ width: `${((successCount + failedCount) / progressTotal) * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Contadores Detalhados */}
                        <div className="w-full grid grid-cols-3 gap-3 mt-4 mb-6">
                            <div className="bg-page border border-border rounded-xl p-3 text-center">
                                <p className="text-[10px] uppercase font-bold text-text-secondary">Entregues</p>
                                <p className="text-lg font-black text-green-500 mt-1 flex justify-center items-center gap-1">
                                    <CheckCircle2 size={14}/> {successCount}
                                </p>
                            </div>
                            <div className="bg-page border border-border rounded-xl p-3 text-center">
                                <p className="text-[10px] uppercase font-bold text-text-secondary">Falhas</p>
                                <p className="text-lg font-black text-red-500 mt-1 flex justify-center items-center gap-1">
                                    <AlertTriangle size={14}/> {failedCount}
                                </p>
                            </div>
                            <div className="bg-page border border-border rounded-xl p-3 text-center">
                                <p className="text-[10px] uppercase font-bold text-text-secondary">Total</p>
                                <p className="text-lg font-black text-text-primary mt-1">
                                    {progressTotal}
                                </p>
                            </div>
                        </div>

                        {/* Botão de Ação Atualizado para Minimizar */}
                        <button 
                            onClick={() => {
                                if (!isFinished) {
                                    setIsProgressMinimized(true); // Apenas minimiza
                                } else {
                                    setIsProgressModalOpen(false); // Fecha tudo se já acabou
                                    setCurrentBatchId(null);
                                }
                            }} 
                            className={`w-full py-3 rounded-xl font-bold transition-all ${!isFinished ? 'bg-page border border-border text-text-secondary hover:text-text-primary hover:bg-surface' : 'bg-green-500 text-white shadow-lg hover:bg-green-600'}`}
                        >
                            {!isFinished ? "Minimizar Acompanhamento" : "Concluir"}
                        </button>
                    </div>
                </div>
            )}

            {/* WIDGET MINIMIZADO (Fica no cantinho da tela) */}
            {isProgressModalOpen && isProgressMinimized && (
                <div className="fixed bottom-6 right-6 z-[60] bg-surface border border-border shadow-2xl rounded-2xl p-4 w-72 animate-in slide-in-from-bottom-5">
                    <div className="flex justify-between items-center mb-3">
                        <h4 className="font-bold text-sm text-text-primary flex items-center gap-2">
                            {isFinished ? <CheckCircle2 size={16} className="text-green-500" /> : <Loader2 size={16} className="animate-spin text-saas-primary" />}
                            {isFinished ? "Disparo Concluído!" : "Disparando..."}
                        </h4>
                        <button 
                            onClick={() => setIsProgressMinimized(false)}
                            className="text-[11px] text-saas-primary hover:underline font-bold px-2 py-1 bg-saas-primary/10 rounded-lg"
                        >
                            Maximizar
                        </button>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-text-secondary mb-1.5 font-medium">
                        <span>{successCount + failedCount} de {progressTotal}</span>
                        <span>{Math.round(((successCount + failedCount) / progressTotal) * 100)}%</span>
                    </div>
                    
                    <div className="h-1.5 w-full bg-page rounded-full overflow-hidden mb-1">
                        <div 
                            className={`h-full transition-all duration-500 ease-out ${isFinished ? 'bg-green-500' : 'bg-saas-primary'}`}
                            style={{ width: `${((successCount + failedCount) / progressTotal) * 100}%` }}
                        />
                    </div>

                    {isFinished && (
                        <button 
                            onClick={() => {
                                setIsProgressModalOpen(false);
                                setIsProgressMinimized(false);
                                setCurrentBatchId(null);
                            }}
                            className="mt-3 w-full bg-green-500 text-white text-xs py-2.5 rounded-lg font-bold hover:bg-green-600 transition-colors"
                        >
                            Fechar
                        </button>
                    )}
                </div>
            )}

        </div>
    );
}
