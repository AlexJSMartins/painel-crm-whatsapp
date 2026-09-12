// frontend/src/components/TemplateExamples.tsx
import React from 'react';
import { Image as ImageIcon, Video, FileCheck, ArrowRight } from 'lucide-react';

// ============================================================================
// MODELOS PRÉ-APROVADOS (EXEMPLOS PARA O LEAD)
// ============================================================================
const PRE_APPROVED_TEMPLATES = [
    {
        name: 'oferta_especial',
        category: 'MARKETING',
        language: 'pt_BR',
        headerType: 'TEXT',
        headerText: '🔥 OFERTA EXCLUSIVA',
        bodyText: 'Olá {{1}}! Separamos um desconto imperdível para você em nossa loja. \n\nClique no botão abaixo para garantir sua vaga antes que acabe.',
        footerText: 'Válido por apenas 24h',
        buttons: [{ type: 'URL', text: 'Garantir Desconto', value: 'https://seulink.com' }]
    },
    {
        name: 'cobranca_pix',
        category: 'UTILITY',
        language: 'pt_BR',
        headerType: 'TEXT',
        headerText: '💳 Pagamento Pendente',
        bodyText: 'Olá {{1}}! Seu pedido está quase confirmado. \n\nCopie o código PIX abaixo para finalizar a compra:\n\n{{2}}\n\nApós o pagamento, seu acesso será liberado imediatamente.',
        footerText: 'Equipe de Vendas',
        buttons: [{ type: 'QUICK_REPLY', text: 'Já paguei!', value: '' }]
    },
    {
        name: 'boas_vindas_atendimento',
        category: 'MARKETING',
        language: 'pt_BR',
        headerType: 'IMAGE',
        headerText: '',
        bodyText: 'Olá {{1}}! Que bom ter você por aqui. \n\nSomos especialistas em acelerar os resultados do seu negócio. Como posso te ajudar hoje?',
        footerText: 'Atendimento Rápido',
        buttons: [
            { type: 'QUICK_REPLY', text: 'Falar com Atendente', value: '' },
            { type: 'QUICK_REPLY', text: 'Ver Produtos', value: '' }
        ]
    }
];

interface TemplateExamplesProps {
    onUseExample: (example: any) => void;
}

export const TemplateExamples: React.FC<TemplateExamplesProps> = ({ onUseExample }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {PRE_APPROVED_TEMPLATES.map((t, idx) => (
                <div key={idx} className="bg-surface border border-border rounded-xl p-5 shadow-sm hover:border-saas-primary transition-all flex flex-col group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="overflow-hidden">
                            <h3 className="font-bold text-sm text-text-primary truncate">{t.name}</h3>
                            <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider mt-1">{t.category}</p>
                        </div>
                    </div>

                    <div className="flex-1 bg-page p-3 rounded-lg border border-border mb-4 relative overflow-hidden opacity-90 group-hover:opacity-100">
                        <div className="bg-white dark:bg-[#202c33] rounded-lg shadow-sm text-sm overflow-hidden border-l-4 border-slate-400 group-hover:border-saas-primary transition-colors">
                            {t.headerType && (
                                <div className="bg-gray-50/50 dark:bg-black/10 border-b border-black/5">
                                    {t.headerType === 'TEXT' ? (
                                        <p className="font-bold text-text-primary text-[11px] p-2">{t.headerText}</p>
                                    ) : (
                                        <div className="h-16 flex flex-col items-center justify-center text-text-secondary gap-1">
                                            {t.headerType === 'IMAGE' && <ImageIcon size={18} />}
                                            {t.headerType === 'VIDEO' && <Video size={18} />}
                                            {t.headerType === 'DOCUMENT' && <FileCheck size={18} />}
                                            <span className="text-[8px] font-bold uppercase">{t.headerType}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                            <div className="p-3">
                                <p className="text-text-primary whitespace-pre-wrap text-[11px] leading-relaxed">
                                    {t.bodyText}
                                </p>
                                {t.footerText && <p className="mt-2 text-[9px] text-text-secondary italic">{t.footerText}</p>}
                            </div>
                        </div>
                        {t.buttons.map((btn, i) => (
                            <div key={i} className="mt-1.5 bg-white dark:bg-[#202c33] py-1.5 text-center rounded text-[10px] text-saas-primary font-bold shadow-sm border border-black/5">
                                {btn.text}
                            </div>
                        ))}
                    </div>

                    <button onClick={() => onUseExample(t)} className="w-full btn-primary py-2 text-xs flex justify-center gap-2">
                        Usar Modelo <ArrowRight size={14} />
                    </button>
                </div>
            ))}
        </div>
    );
};