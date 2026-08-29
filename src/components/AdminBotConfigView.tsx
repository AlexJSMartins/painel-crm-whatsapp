// src/pages/AdminBotConfigView.tsx

import React, { useState, useEffect } from 'react';
import { Bot, Copy, Printer, Save, Loader2, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { toast } from '../ui/use-toast';

// Exportamos a interface para que o AdminPlansPage possa utilizá-la
export interface Customer {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    tenant: {
        id: string;
        status: string;
        planType: string | null;
        expiresAt: string | null;
        kiwifyId: string | null;
        geminiPromptTemplate?: string;
        webhookUrl?: string;
        geminiApiKey?: string;
        apiKey?: string;
    } | null;
}

interface AdminBotConfigViewProps {
    customer: Customer;
    adminSecret: string;
    onBack: () => void;
    onSuccess: () => void;
}

export const AdminBotConfigView: React.FC<AdminBotConfigViewProps> = ({ customer, adminSecret, onBack, onSuccess }) => {
    // =========================================================
    // ESTADOS LOCAIS
    // =========================================================
    const [isSavingBot, setIsSavingBot] = useState(false);
    const [currentApiKey, setCurrentApiKey] = useState('');
    const [botFormData, setBotFormData] = useState({
        geminiPromptTemplate: '',
        webhookUrl: '',
        geminiApiKey: ''
    });

    const [printerToken, setPrinterToken] = useState('');
    const [isGeneratingPrinter, setIsGeneratingPrinter] = useState(false);

    const getHeaders = () => ({ 'painel-adm': adminSecret });

    // =========================================================
    // EFEITO: PREENCHER FORMULÁRIO AO ABRIR
    // =========================================================
    useEffect(() => {
        if (customer.tenant) {
            setBotFormData({
                geminiPromptTemplate: customer.tenant.geminiPromptTemplate || '',
                webhookUrl: customer.tenant.webhookUrl || '',
                geminiApiKey: customer.tenant.geminiApiKey || ''
            });
            setCurrentApiKey(customer.tenant.apiKey || 'Chave não gerada');
            setPrinterToken(''); // Limpa resquícios de tokens anteriores
        }
    }, [customer]);

    // =========================================================
    // FUNÇÕES DA API LOCAIS
    // =========================================================
    const handleSaveBotConfig = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customer.tenant) return;

        setIsSavingBot(true);
        try {
            await api.patch(`/admin/customers/${customer.tenant.id}/bot-config`, botFormData, { headers: getHeaders() });
            toast({ title: 'Configurações de IA salvas com sucesso!', className: 'bg-green-600 text-white' });
            onSuccess(); // Avisa a página pai para recarregar a lista e voltar
        } catch (error) {
            toast({ title: 'Erro ao salvar configurações do Bot', variant: 'destructive' });
        } finally {
            setIsSavingBot(false);
        }
    };

    const copyApiKey = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: 'Copiado para a área de transferência!', className: 'bg-slate-800 text-white' });
    };

    const handleGeneratePrinterToken = async () => {
        if (!customer.tenant) return;
        setIsGeneratingPrinter(true);
        try {
            const res = await api.get(`/admin/customers/${customer.tenant.id}/printer-token`, { headers: getHeaders() });
            setPrinterToken(res.data.deviceToken);
            toast({ title: 'Token da impressora gerado!', className: 'bg-green-600 text-white' });
        } catch (error) {
            toast({ title: 'Erro ao gerar token', variant: 'destructive' });
        } finally {
            setIsGeneratingPrinter(false);
        }
    };

    // =========================================================
    // RENDERIZAÇÃO DA PÁGINA (Página Total, Sem Modal)
    // =========================================================
    return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 animate-in fade-in">
            {/* CABEÇALHO */}
            <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-50 gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-violet-100 rounded-lg text-violet-600">
                        <Bot size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-900 text-lg">Configuração do Agente (God Mode)</h3>
                        <p className="text-xs text-slate-500">Editando o cliente: <b className="text-slate-700">{customer.name}</b></p>
                    </div>
                </div>
                <button 
                    onClick={onBack} 
                    className="text-slate-600 hover:text-slate-900 bg-slate-200 hover:bg-slate-300 px-4 py-2 rounded-xl transition-colors font-bold text-sm flex items-center gap-2"
                >
                    <ArrowLeft size={16}/> Voltar para lista
                </button>
            </div>

            {/* CORPO DA PÁGINA */}
            <div className="p-6 lg:p-10">
                <div className="max-w-4xl mx-auto space-y-10">

                    {/* BLOCO DA IMPRESSORA */}
                    <div className="bg-violet-50 p-6 rounded-2xl border border-violet-100 shadow-inner">
                        <h4 className="text-sm font-bold text-violet-900 flex items-center gap-2 mb-2">
                            <Printer size={20} className="text-violet-600" /> Gerador de Instalação (Impressora)
                        </h4>
                        <p className="text-xs text-violet-700 mb-4 leading-relaxed">
                            <b>Ferramenta de Setup:</b> Este token não fica salvo no banco de dados. Clique em gerar, copie o código e cole no aplicativo "Superfacilita Impressora" no Windows do cliente. 
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                readOnly
                                type="text"
                                className="flex-1 bg-white border border-violet-200 rounded-xl px-4 py-3 text-sm text-slate-600 font-mono outline-none shadow-sm"
                                value={printerToken || 'Clique no botão ao lado...'}
                            />
                            {printerToken ? (
                                <button
                                    type="button"
                                    onClick={() => copyApiKey(printerToken)}
                                    className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 font-bold transition-colors"
                                >
                                    <Copy size={18} /> Copiar
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleGeneratePrinterToken}
                                    disabled={isGeneratingPrinter}
                                    className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 font-bold transition-colors min-w-[150px] shadow-sm"
                                >
                                    {isGeneratingPrinter ? <Loader2 className="animate-spin" size={18} /> : 'Gerar Token'}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* FORMULÁRIO PRINCIPAL */}
                    <form id="bot-config-form" onSubmit={handleSaveBotConfig} className="space-y-8">
                        
                        {/* API KEY */}
                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Chave da API (Security Token do n8n)</label>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <input readOnly type="text" className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-500 font-mono outline-none shadow-sm" value={currentApiKey} />
                                <button type="button" onClick={() => copyApiKey(currentApiKey)} className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 py-3 rounded-xl flex items-center justify-center gap-2 font-bold transition-colors"><Copy size={18} /> Copiar</button>
                            </div>
                            <p className="text-xs text-slate-500 mt-2">Use esta chave no Header <code className="bg-white border px-1 py-0.5 rounded">x-api-key</code> do nó HTTP Request do n8n.</p>
                        </div>

                        {/* CONFIGS IA */}
                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Webhook URL (Onde o sistema avisará o n8n)</label>
                                <input type="url" placeholder="https://n8n.suaempresa.com/webhook/..." className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none font-mono transition-shadow shadow-sm" value={botFormData.webhookUrl} onChange={e => setBotFormData({ ...botFormData, webhookUrl: e.target.value })} />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Gemini API Key (Chave Específica deste cliente)</label>
                                <input type="text" placeholder="AIzaSy..." className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none font-mono transition-shadow shadow-sm" value={botFormData.geminiApiKey} onChange={e => setBotFormData({ ...botFormData, geminiApiKey: e.target.value })} />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Prompt de Sistema (Gemini / God Mode)</label>
                                <p className="text-xs text-slate-500 mb-2">Instrua a IA sobre como vender ou como disparar as tags para o n8n.</p>
                                <textarea rows={12} className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none resize-y transition-shadow shadow-sm leading-relaxed" placeholder="Você é um assistente virtual..." value={botFormData.geminiPromptTemplate} onChange={e => setBotFormData({ ...botFormData, geminiPromptTemplate: e.target.value })}></textarea>
                            </div>
                        </div>

                        {/* AÇÕES DE SALVAR */}
                        <div className="pt-8 border-t border-slate-100 flex flex-col-reverse sm:flex-row gap-4 justify-end">
                            <button type="button" onClick={onBack} className="px-8 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">Cancelar</button>
                            <button type="submit" disabled={isSavingBot} className="min-w-[200px] px-8 py-3 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-700 transition-colors flex justify-center items-center gap-2 shadow-sm">
                                {isSavingBot ? <Loader2 className="animate-spin" size={20} /> : <><Save size={20} /> Salvar Configurações</>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};