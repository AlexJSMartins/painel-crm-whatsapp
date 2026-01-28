import React, { useState, useEffect } from 'react';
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

} from 'lucide-react';
import { toast } from '../ui/use-toast';
import * as XLSX from 'xlsx'; // Importação do SheetJS
import api from '../services/api';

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

export const BulkMessagePage: React.FC = () => {
    // --- States Gerais ---
    const [lists, setLists] = useState<ContactList[]>([]);
    const [templates, setTemplates] = useState<Template[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);

    // States do Formulário de Envio
    const [selectedList, setSelectedList] = useState('');
    const [messageText, setMessageText] = useState('');
    const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>(undefined);

    // Armazena os valores digitados em cada variável: { "2": "50% OFF", "3": "Amanhã" }
    const [variableValues, setVariableValues] = useState<Record<string, string>>({});

    // Armazena quais variáveis o template atual possui: [1, 2]
    const [templateVars, setTemplateVars] = useState<number[]>([]);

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
            setMessageText("");
            setTemplateVars([]);
            setVariableValues({});
            return;
        }

        const template = templates.find(t => t.id === templateId);
        if (template) {
            setSelectedTemplateId(template.id);
            const rawText = extractBodyFromTemplate(template);

            // NOVO: Detecta variáveis {{1}}, {{2}}... usando Regex
            const matches = rawText.match(/{{\d+}}/g);
            if (matches) {
                // Extrai apenas os números únicos: [1, 2]
                const vars = Array.from(new Set(matches.map(m => parseInt(m.replace(/\D/g, ''))))).sort((a, b) => a - b);
                setTemplateVars(vars);
            } else {
                setTemplateVars([]);
            }

            // Inicializa valores vazios
            setVariableValues({});

            // Seta o texto inicial
            setMessageText(rawText);
        }
    };

    const handleVariableChange = (varNum: number, value: string) => {
        setVariableValues(prev => ({
            ...prev,
            [String(varNum)]: value
        }));
    };

    const handleImportSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!csvFile || !importName) {
            toast({ title: "Erro", description: "Preencha todos os campos.", variant: "destructive" });
            return;
        }
        setIsUploading(true);
        setUploadProgress(10);
        const reader = new FileReader();
        reader.onload = async (evt) => {
            try {
                const bstr = evt.target?.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);
                setUploadProgress(40);
                const contacts = data.map((row: any) => {
                    const normalizedRow: any = {};
                    Object.keys(row).forEach(key => normalizedRow[key.toLowerCase().trim()] = row[key]);
                    let phone = normalizedRow.phone || normalizedRow.telefone || normalizedRow.whatsapp || normalizedRow.celular || normalizedRow.numero;
                    if (phone) phone = String(phone).replace(/\D/g, '');
                    return { waId: phone, name: normalizedRow.name || normalizedRow.nome || "Sem Nome" };
                }).filter((c: any) => c.waId && c.waId.length >= 10);
                if (contacts.length === 0) throw new Error("Nenhum contato válido encontrado.");
                setUploadProgress(60);
                await api.post('/contact/import', { contacts, listName: importName });
                setUploadProgress(100);
                toast({ title: "Sucesso!", description: `${contacts.length} contatos importados.` });
                fetchInitialData();
                setIsImportModalOpen(false);
                setImportName('');
                setCsvFile(null);
            } catch (error: any) {
                const errorMsg = error.response?.data?.message || error.message || "Falha ao processar.";
                toast({ title: "Erro", description: errorMsg, variant: "destructive" });
            } finally {
                setIsUploading(false);
                setUploadProgress(0);
            }
        };
        reader.readAsBinaryString(csvFile);
    };

   const handleSendCampaign = async () => {
        // Validação inicial
        if (!selectedList || !messageText) {
            toast({ 
                title: "Campos obrigatórios", 
                description: "Selecione uma lista e verifique a mensagem.", 
                variant: "destructive" // Vermelho
            });
            return;
        }

        setIsSending(true); // Trava o botão

        try {
            await api.post('/campaign/send', {
                listName: selectedList,
                message: messageText,
                templateId: selectedTemplateId 
            });

            // ✅ FEEDBACK VERDE DE SUCESSO
            toast({
                title: "Sucesso! 🚀",
                description: `Campanha enviada para a lista "${selectedList}".`,
                className: "bg-green-600 text-white border-none" // Força a cor Verde
            });

            // --- RESET DO FORMULÁRIO ---
            setMessageText('');
            setSelectedList('');
            setSelectedTemplateId(undefined);
            setVariableValues({});
            setTemplateVars([]);

        } catch (error: any) {
            console.error(error);
            
            // ❌ FEEDBACK VERMELHO DE ERRO
            toast({
                title: "Erro ao enviar",
                description: error.response?.data?.message || "Ocorreu uma falha no disparo.",
                variant: "destructive" // Padrão vermelho do componente
            });

        } finally {
            setIsSending(false); // Destrava o botão
        }
    };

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
                                <div className="relative group">
                                    <select className="input-field appearance-none cursor-pointer" onChange={handleTemplateSelect}>
                                        <option value="">Não, vou escrever texto livre...</option>
                                        {templates.map(t => (
                                            <option key={t.id} value={t.id} disabled={t.status !== 'APPROVED'} className={t.status !== 'APPROVED' ? 'text-gray-400' : ''}>
                                                {getTemplateLabel(t)}
                                            </option>
                                        ))}
                                    </select>
                                    <FileText size={18} className="absolute right-3 top-3 text-text-secondary pointer-events-none" />
                                </div>
                            </div>

                            {/* 3. Área de Conteúdo (CONDICIONAL) */}
                            <div>
                                <label className="input-label">3. Conteúdo da Mensagem</label>

                                {selectedTemplateId ? (
                                    // --- MODO EDITOR DE VARIÁVEIS (Template Selecionado) ---
                                    <div className="space-y-4 bg-bg-page/50 p-4 rounded-xl border border-border">
                                        <div className="flex items-center gap-2 text-sm text-saas-primary font-bold mb-2">
                                            <CheckCircle2 size={16} /> Template Selecionado
                                        </div>

                                        {templateVars.length === 0 ? (
                                            <p className="text-sm text-text-secondary italic">Este template não possui variáveis para editar. É só enviar!</p>
                                        ) : (
                                            <div className="grid gap-4">
                                                {templateVars.map(varNum => (
                                                    <div key={varNum}>
                                                        <label className="text-xs font-bold uppercase text-text-secondary mb-1 block">
                                                            Variável {`{{${varNum}}}`}
                                                            {varNum === 1 && <span className="ml-2 text-saas-primary">(Nome do Cliente - Automático)</span>}
                                                        </label>

                                                        {varNum === 1 ? (
                                                            // Input Bloqueado para Nome
                                                            <div className="relative">
                                                                <input
                                                                    type="text"
                                                                    className="input-field bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-not-allowed border-dashed"
                                                                    value="Nome do Cliente (Preenchido automaticamente)"
                                                                    disabled
                                                                />
                                                                <User size={16} className="absolute right-3 top-3 text-gray-400" />
                                                            </div>
                                                        ) : (
                                                            // Input Livre para outras variáveis
                                                            <div className="relative">
                                                                <input
                                                                    type="text"
                                                                    className="input-field border-saas-primary/30 focus:border-saas-primary bg-white dark:bg-input-bg"
                                                                    placeholder={`Digite o conteúdo para {{${varNum}}}...`}
                                                                    value={variableValues[String(varNum)] || ''}
                                                                    onChange={(e) => handleVariableChange(varNum, e.target.value)}
                                                                />
                                                                <Type size={16} className="absolute right-3 top-3 text-saas-primary/50" />
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Preview do texto bruto (Opcional, para debug visual do usuário) */}
                                        <div className="mt-4 pt-4 border-t border-border/50">
                                            <p className="text-[10px] uppercase text-text-secondary font-bold mb-1">Como o sistema vê a mensagem:</p>
                                            <div className="text-xs text-text-secondary bg-bg-page p-2 rounded font-mono whitespace-pre-wrap opacity-70">
                                                {messageText}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    // --- MODO TEXTO LIVRE (Sem Template) ---
                                    <div className="relative">
                                        <textarea
                                            className="input-field min-h-[180px] resize-none p-4 leading-relaxed font-sans"
                                            placeholder="Olá {{1}},&#10;&#10;Escreva sua mensagem aqui.&#10;Você pode usar emojis 🚀"
                                            value={messageText}
                                            onChange={(e) => setMessageText(e.target.value)}
                                        />
                                        <div className="absolute bottom-3 right-3 text-xs text-text-secondary bg-surface/50 p-1 rounded backdrop-blur-sm border border-border">
                                            {messageText.length} caracteres
                                        </div>
                                        <p className="text-xs text-text-secondary mt-2 flex gap-2 items-center">
                                            <span className="bg-saas-primary/10 text-saas-primary px-1.5 py-0.5 rounded font-mono font-bold">{'{'}{'{'}1{'}'}{'}'}</span> substitui pelo Nome do Cliente
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer Botão */}
                        <div className="mt-8 pt-6 border-t border-border flex justify-end">
                            <button
                                onClick={handleSendCampaign}
                                className="btn-primary w-full md:w-auto text-base py-3 px-8 shadow-lg shadow-saas-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                disabled={!selectedList || !messageText || isSending} // Desabilita se estiver enviando
                            >
                                {isSending ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin mr-2" />
                                        Enviando...
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} className="mr-2" />
                                        Confirmar e Disparar
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* DIREITA: Preview Mobile (Sticky) */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24">
                        <div className="flex items-center justify-between mb-4 px-2">
                            <span className="text-xs font-bold uppercase text-text-secondary tracking-widest">Preview em Tempo Real</span>
                            <Smartphone size={18} className="text-text-secondary" />
                        </div>

                        {/* PHONE MOCKUP */}
                        <div className="relative mx-auto border-gray-800 dark:border-gray-900 bg-gray-800 border-[12px] rounded-[2.5rem] h-[600px] w-[300px] shadow-2xl ring-1 ring-white/10">
                            <div className="h-[32px] w-[3px] bg-gray-800 absolute -left-[15px] top-[72px] rounded-l-lg"></div>
                            <div className="h-[46px] w-[3px] bg-gray-800 absolute -left-[15px] top-[124px] rounded-l-lg"></div>
                            <div className="h-[64px] w-[3px] bg-gray-800 absolute -right-[15px] top-[142px] rounded-r-lg"></div>

                            <div className="rounded-[2rem] overflow-hidden w-full h-full bg-[#e5ddd5] dark:bg-[#0b141a] relative flex flex-col">
                                <div className="bg-[#075E54] dark:bg-[#1F2C34] p-3 flex items-center gap-3 text-white shadow-md z-10">
                                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-xs border border-white/10">L</div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold leading-tight">Sua Empresa</span>
                                        <span className="text-[10px] opacity-80">visto por último hoje às 10:00</span>
                                    </div>
                                </div>

                                <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3"
                                    style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: '300px', backgroundBlendMode: 'overlay' }}>

                                    <div className="self-center bg-[#e1f3fb] dark:bg-[#1F2C34] text-text-secondary text-[10px] font-bold px-2 py-1 rounded-lg shadow-sm uppercase mb-2 border border-black/5">Hoje</div>

                                    {messageText ? (
                                        <div className="self-end bg-[#E7FFDB] dark:bg-[#005C4B] p-2.5 rounded-lg rounded-tr-none shadow-sm max-w-[90%] text-[14px] text-black dark:text-gray-100 break-words whitespace-pre-wrap leading-snug animate-in fade-in slide-in-from-bottom-2 duration-300">
                                            {/* Formatação Visual do Preview */}
                                            <span dangerouslySetInnerHTML={{ __html: formatMessagePreview(messageText) }} />
                                            <div className="text-[10px] text-right opacity-60 mt-1 flex justify-end gap-1 items-center">
                                                10:42 <CheckCircle2 size={12} className="text-[#53bdeb]" />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-full opacity-60 gap-2">
                                            <Smartphone size={32} className="text-gray-400" />
                                            <p className="text-xs text-center bg-white/60 dark:bg-black/40 p-2 rounded-lg text-gray-600 dark:text-gray-300">
                                                Selecione um template para ver o preview.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-[#f0f2f5] dark:bg-[#1F2C34] p-2 flex items-center gap-2 pb-6">
                                    <div className="w-full h-9 bg-white dark:bg-[#2A3942] rounded-full px-4 text-sm flex items-center text-gray-400 shadow-sm">Mensagem</div>
                                    <div className="w-10 h-10 bg-[#00A884] rounded-full flex items-center justify-center text-white shadow-md"><Send size={18} /></div>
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

            {/* --- MODAL DE IMPORTAÇÃO (Fica igual, sem alterações lógicas, apenas o visual) --- */}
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

        </div>
    );
}
