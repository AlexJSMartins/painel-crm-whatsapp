import React, { useState, useEffect } from 'react';
import { Edit, Trash, Plus, X, Save, ShoppingBag, Check, Link as LinkIcon } from 'react-feather';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// Interface para o Produto (Focada nos dados de produto, não no funil)
interface Product {
  id: string;
  name: string;
  description: string;
  checkoutUrl: string;
  keywords: string[];
  benefits: string[];
  tenantId: string;
}

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Estado do Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Campos do Formulário
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    checkoutUrl: '',
    keywords: '', // String separada por vírgulas
    benefits: '', // String separada por quebra de linha
    tenantId: '', 
  });

  // --- AÇÕES DE API ---

 const fetchProducts = async () => {
    setIsLoading(true);
    
    // 1. Pega o token do armazenamento local
    const token = localStorage.getItem('crm_token');

    // 2. Se não houver token, para a execução (ou redireciona para login)
    if (!token) {
        console.error("Token JWT não encontrado. Redirecionando.");
        setIsLoading(false);
        // Opcional: Redirecionar se o token sumir
        // window.location.href = '/login'; 
        return;
    }

    try {
        const response = await fetch(`${API_URL}/product`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                // 3. Adiciona o token no formato Bearer
                'Authorization': `Bearer ${token}` 
            }
        });

        // 4. Tratamento de erro 401 (Token inválido ou expirado)
        if (response.status === 401) {
            console.error("Sessão expirada. Faça login novamente.");
            // Força logout e limpa o token quebrado
            localStorage.removeItem('crm_token');
            localStorage.removeItem('crm_user');
            // window.location.href = '/login'; 
            return;
        }

        if (response.ok) {
            const data = await response.json();
            setProducts(data);
        } else {
            // Trata outros erros HTTP (404, 500, etc.)
            const errorText = await response.text();
            throw new Error(`Falha na requisição: ${response.status} ${errorText}`);
        }
    } catch (error) {
        console.error("Erro ao buscar produtos:", error);
    } finally {
        setIsLoading(false);
    }
};

  const handleDelete = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este produto?")) return;
    try {
      await fetch(`${API_URL}/product/${id}`, { method: 'DELETE' });
      fetchProducts(); 
    } catch (error) {
      alert("Erro ao excluir");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        checkoutUrl: formData.checkoutUrl,
        tenantId: formData.tenantId,
        keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k),
        benefits: formData.benefits.split('\n').map(b => b.trim()).filter(b => b),
      };

      const url = editingId ? `${API_URL}/product/${editingId}` : `${API_URL}/product`;
      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Falha ao salvar");
      
      setIsModalOpen(false);
      fetchProducts();
      resetForm();

    } catch (error) {
      console.error(error);
      alert("Erro ao salvar produto.");
    }
  };

  // --- AUXILIARES ---

  const openNewModal = () => {
    resetForm();
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description || '',
      checkoutUrl: product.checkoutUrl || '',
      keywords: product.keywords ? product.keywords.join(', ') : '',
      benefits: product.benefits ? product.benefits.join('\n') : '',
      tenantId: product.tenantId,
    });
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      checkoutUrl: '',
      keywords: '',
      benefits: '',
      tenantId: '', 
    });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-gray-50 dark:bg-background-dark text-slate-800 dark:text-white">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2 text-slate-700 dark:text-slate-100">
            <ShoppingBag className="text-primary " /> Produtos
          </h1>
          <p className="text-slate-700 dark:text-slate-400 mt-1">Gerencie seu catálogo de produtos para venda.</p>
        </div>
        <button 
          onClick={openNewModal}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg transition-colors shadow-md active:scale-95"
        >
          <Plus size={20} />
          Novo Produto
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10 text-slate-500">Carregando produtos...</div>
      ) : products.length === 0 ? (
         <div className="text-center py-10 text-slate-500 bg-white dark:bg-[#102222] rounded-xl border border-dashed border-slate-300 dark:border-white/10">
            <ShoppingBag className="mx-auto mb-2 opacity-50" size={48} />
            <p>Nenhum produto cadastrado.</p>
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white dark:bg-[#102222] border border-gray-200 dark:border-white/10 rounded-xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col">
              
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-xl truncate text-slate-800 dark:text-white">{product.name}</h3>
                    {product.checkoutUrl && (
                        <a href={product.checkoutUrl} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
                            <LinkIcon size={12} /> Link de Checkout
                        </a>
                    )}
                </div>
                <div className="flex gap-1 ml-2">
                  <button onClick={() => openEditModal(product)} className="text-primary hover:text-primary/90 p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"><Edit size={18} /></button>
                  <button onClick={() => handleDelete(product.id)} className="text-red-500 hover:text-red-600 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"><Trash size={18} /></button>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-3 flex-1">
                {product.description || "Sem descrição"}
              </p>
              
              {/* Benefícios (Preview) */}
              {product.benefits && product.benefits.length > 0 && (
                  <div className="mb-4 space-y-1">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Benefícios</p>
                      {product.benefits.slice(0, 2).map((b, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                              <Check size={12} className="text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="truncate">{b}</span>
                          </div>
                      ))}
                      {product.benefits.length > 2 && <p className="text-xs text-slate-400 pl-5">...e mais {product.benefits.length - 2}</p>}
                  </div>
              )}

              <div className="border-t border-gray-100 dark:border-white/5 pt-3 mt-auto">
                 <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Palavras-chave</p>
                 <div className="flex flex-wrap gap-2">
                    {product.keywords?.slice(0, 4).map((kw, i) => (
                    <span key={i} className="text-xs bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-md border border-slate-200 dark:border-white/10">
                        {kw}
                    </span>
                    ))}
                    {product.keywords?.length > 4 && <span className="text-xs text-slate-400 px-1">+{product.keywords.length - 4}</span>}
                 </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#102222] w-full max-w-lg rounded-2xl shadow-2xl flex flex-col my-8">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-200 dark:border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">{editingId ? 'Editar Produto' : 'Novo Produto'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-red-500 transition-colors">
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto max-h-[70vh]">
              
              {/* Nome */}
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Nome do Produto</label>
                <input 
                  type="text" 
                  required
                  className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: Sérum Facial"
                />
              </div>

              {/* Descrição */}
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Descrição (Para a IA)</label>
                <textarea 
                  className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all"
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Descreva o produto e seus diferenciais..."
                />
              </div>

              {/* Checkout URL */}
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Link de Checkout</label>
                <input 
                  type="url" 
                  className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all"
                  value={formData.checkoutUrl}
                  onChange={e => setFormData({...formData, checkoutUrl: e.target.value})}
                  placeholder="https://..."
                />
              </div>

              {/* Palavras-chave */}
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Palavras-chave (separadas por vírgula)</label>
                <input 
                  type="text" 
                  className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all"
                  value={formData.keywords}
                  onChange={e => setFormData({...formData, keywords: e.target.value})}
                  placeholder="botox, pele, rugas"
                />
                <p className="text-xs text-slate-400 mt-1">Termos que a IA vai monitorar para oferecer este produto.</p>
              </div>

              {/* Benefícios */}
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Benefícios (um por linha)</label>
                <textarea 
                  className="w-full rounded-lg border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 px-3 py-2 text-slate-800 dark:text-white focus:ring-2 focus:ring-primary outline-none transition-all"
                  rows={4}
                  value={formData.benefits}
                  onChange={e => setFormData({...formData, benefits: e.target.value})}
                  placeholder="Clareia manchas&#10;Reduz rugas&#10;Fácil aplicação"
                />
              </div>

              {/* Tenant ID (Temporário) */}
              <div className="pt-2 border-t border-dashed border-slate-200 dark:border-white/10">
                <label className="block text-xs font-mono mb-1 text-slate-400">ID do Tenant (Debug)</label>
                <input 
                  type="text" 
                  className="w-full rounded-md border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/20 px-2 py-1 text-xs font-mono text-slate-500 focus:outline-none"
                  value={formData.tenantId}
                  onChange={e => setFormData({...formData, tenantId: e.target.value})}
                  placeholder="UUID do tenant"
                />
              </div>

            </form>

            {/* Modal Footer */}
            <div className="p-5 border-t border-gray-200 dark:border-white/10 flex justify-end gap-3 bg-gray-50 dark:bg-white/5 rounded-b-2xl">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-lg text-slate-600 hover:bg-gray-200 dark:text-slate-300 dark:hover:bg-white/10 transition-colors font-medium"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-transform active:scale-95 font-medium shadow-lg shadow-primary/20"
              >
                <Save size={18} />
                Salvar Produto
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};