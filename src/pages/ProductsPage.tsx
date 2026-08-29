// src/pages/ProductsPage.tsx
import React, { useState, useEffect } from 'react';
import { 
  Edit, Trash, Plus, X, Save, ShoppingBag, Check, Link as LinkIcon, 
  Search, Package, Store, Loader, AlertCircle
} from 'lucide-react';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// Interface para o Produto
interface Product {
  id: string;
  name: string;
  description: string;
  checkoutUrl: string;
  keywords: string[];
  benefits: string[];
  tenantId: string;
}

// Interface para a Loja (Tenant)
interface Tenant {
  id: string;
  name: string;
}

interface Notification {
  show: boolean;
  message: string;
  type: 'success' | 'error';
}

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Feedback
  const [notification, setNotification] = useState<Notification>({ show: false, message: '', type: 'success' });
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Estado do Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Campos do Formulário
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    checkoutUrl: '',
    keywords: '', 
    benefits: '', 
    tenantId: '', 
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: 'success' }), 4000);
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('crm_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  // 1. Buscar Lojas (Tenants)
  const fetchTenants = async () => {
    try {
      const response = await fetch(`${API_URL}/tenant`, {
        method: 'GET',
        headers: getAuthHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        const tenantsList = Array.isArray(data) ? data : (data.tenants || []);
        setTenants(tenantsList);
        
        if (tenantsList.length === 1 && !editingId) {
          setFormData(prev => ({ ...prev, tenantId: tenantsList[0].id }));
        }
      }
    } catch (error) {
      console.error("Erro ao buscar lojas:", error);
    }
  };

  // 2. Buscar Produtos
  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/product`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este produto?")) return;
    
    setActionLoading(id + 'delete');
    try {
      const response = await fetch(`${API_URL}/product/${id}`, { 
          method: 'DELETE',
          headers: getAuthHeaders()
      });
      if (response.ok) {
        showToast("Produto removido com sucesso");
        fetchProducts();
      }
    } catch (error) {
      showToast("Erro ao excluir produto", "error");
    } finally {
      setActionLoading(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tenantId) return showToast("Selecione a loja vinculada", "error");

    setIsSaving(true);
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        checkoutUrl: formData.checkoutUrl,
        keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k),
        benefits: formData.benefits.split('\n').map(b => b.trim()).filter(b => b),
        tenantId: formData.tenantId,
      };

      const url = editingId ? `${API_URL}/product/${editingId}` : `${API_URL}/product`;
      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Falha ao salvar");
      
      showToast(editingId ? "Produto atualizado" : "Produto cadastrado!");
      setIsModalOpen(false);
      fetchProducts();
      resetForm();
    } catch (error) {
      showToast("Erro ao salvar produto", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const openNewModal = () => {
    resetForm();
    setEditingId(null);
    setIsModalOpen(true);
    if (tenants.length === 1) {
      setFormData(prev => ({ ...prev, tenantId: tenants[0].id }));
    }
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description || '',
      checkoutUrl: product.checkoutUrl || '',
      keywords: product.keywords ? product.keywords.join(', ') : '',
      benefits: product.benefits ? product.benefits.join('\n') : '',
      tenantId: product.tenantId || '',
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
      tenantId: tenants.length === 1 ? tenants[0].id : '',
    });
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.keywords.some(k => k.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  useEffect(() => {
    fetchTenants();
    fetchProducts();
  }, []);

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-page">
      
      {/* TOAST FEEDBACK */}
      {notification.show && (
        <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl animate-in slide-in-from-right border ${
          notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {notification.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
          <span className="font-bold">{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2 text-text-primary tracking-tight">
            Catálogo de Produtos
          </h1>
          <p className="text-text-secondary mt-1">Configure os itens que o Robô irá oferecer nas conversas.</p>
        </div>
        <button onClick={openNewModal} className="btn-primary">
          <Plus size={20} /> Novo Produto
        </button>
      </div>

      {/* Barra de Pesquisa */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
          <input
            type="text"
            placeholder="Buscar por nome ou tag..."
            className="input-field pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Lista de Produtos */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-text-secondary gap-3">
          <Loader className="animate-spin text-[var(--saas-primary)]" size={32} />
          <p className="animate-pulse">Sincronizando catálogo...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
         <div className="text-center py-20 border-2 border-dashed border-[var(--input-border)] rounded-3xl bg-surface/50">
            <Package className="mx-auto mb-4 text-text-secondary opacity-30" size={48} />
            <h3 className="text-lg font-bold text-text-primary">Nenhum produto encontrado</h3>
            <p className="text-text-secondary mt-1">Cadastre seus produtos para treinar a IA.</p>
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-surface border border-[var(--input-border)] rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col group relative overflow-hidden">
              
              <div className="absolute top-0 left-0 w-1 h-full bg-[var(--saas-primary)] opacity-0 group-hover:opacity-100 transition-opacity"></div>

              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg truncate text-text-primary">{product.name}</h3>
                    {product.checkoutUrl && (
                        <a href={product.checkoutUrl} target="_blank" rel="noreferrer" className="text-[10px] text-[var(--saas-primary)] hover:underline flex items-center gap-1 mt-1 font-bold uppercase tracking-wider">
                            <LinkIcon size={12} /> Link de Checkout
                        </a>
                    )}
                </div>
                <div className="flex gap-1 ml-2">
                  <button onClick={() => openEditModal(product)} className="text-text-secondary hover:text-[var(--saas-primary)] p-2 hover:bg-page rounded-lg transition-colors">
                    <Edit size={18} />
                  </button>
                  <button onClick={() => handleDelete(product.id)} className="text-text-secondary hover:text-red-500 p-2 hover:bg-page rounded-lg transition-colors">
                    {actionLoading === product.id + 'delete' ? <Loader className="animate-spin" size={18} /> : <Trash size={18} />}
                  </button>
                </div>
              </div>

              <p className="text-sm text-text-secondary mb-4 line-clamp-3 flex-1 leading-relaxed">
                {product.description || "Sem descrição definida."}
              </p>
              
              {/* Benefícios (Preview) */}
              {product.benefits && product.benefits.length > 0 && (
                  <div className="mb-4 space-y-1.5 bg-page/50 p-3 rounded-xl border border-[var(--input-border)]">
                      <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1">Diferenciais</p>
                      {product.benefits.slice(0, 2).map((b, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-text-primary">
                              <Check size={12} className="text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="truncate">{b}</span>
                          </div>
                      ))}
                      {product.benefits.length > 2 && <p className="text-[10px] text-text-secondary italic">+{product.benefits.length - 2} outros benefícios</p>}
                  </div>
              )}

              <div className="pt-3 mt-auto flex justify-between items-center border-t border-[var(--input-border)]">
                  <div className="flex flex-wrap gap-1">
                    {product.keywords?.slice(0, 3).map((kw, i) => (
                    <span key={i} className="text-[9px] bg-page border border-[var(--input-border)] text-text-secondary px-2 py-0.5 rounded-md font-medium uppercase">
                        #{kw}
                    </span>
                    ))}
                  </div>
                  <span className="text-[10px] text-text-secondary flex items-center gap-1 font-bold">
                    <Store size={10}/> {tenants.find(t => t.id === product.tenantId)?.name || 'Loja'}
                  </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-surface w-full max-w-lg rounded-2xl shadow-2xl flex flex-col my-8 border border-[var(--input-border)] overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-[var(--input-border)] flex justify-between items-center bg-page/50">
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-[var(--saas-primary)]/10 text-[var(--saas-primary)] rounded-lg">
                      <ShoppingBag size={20} />
                  </div>
                  <h2 className="text-lg font-bold text-text-primary">{editingId ? 'Editar Produto' : 'Novo Produto'}</h2>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-text-secondary hover:text-red-500 transition-colors">
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
              
              {/* DROPDOWN DE LOJAS */}
              <div>
                <label className="input-label">Loja Vinculada</label>
                <div className="relative">
                    <select
                        required
                        className="input-field appearance-none cursor-pointer"
                        value={formData.tenantId}
                        onChange={e => setFormData({ ...formData, tenantId: e.target.value })}
                    >
                        <option value="" disabled>Selecione a loja...</option>
                        {tenants.map(tenant => (
                            <option key={tenant.id} value={tenant.id}>
                                {tenant.name}
                            </option>
                        ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                </div>
              </div>

              {/* Nome */}
              <div>
                <label className="input-label">Nome do Produto</label>
                <input 
                  type="text" 
                  required
                  className="input-field"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: Sérum Renovador"
                />
              </div>

              {/* Descrição */}
              <div>
                <label className="input-label">Descrição</label>
                <textarea 
                  className="input-field resize-none"
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Explique para a IA o que este produto faz..."
                />
              </div>

              {/* Checkout URL */}
              <div>
                <label className="input-label">Link de Pagamento Chekout (Opcional)</label>
                <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
                    <input 
                    type="url" 
                    className="input-field pl-10 font-mono text-xs"
                    value={formData.checkoutUrl}
                    onChange={e => setFormData({...formData, checkoutUrl: e.target.value})}
                    placeholder="https://checkout.exemplo.com/..."
                    />
                </div>
              </div>

              {/* Palavras-chave */}
              <div>
                <label className="input-label">Palavras-chaves que acionam o gatilho do produto (separadas por vírgula)</label>
                <input 
                  type="text" 
                  className="input-field"
                  value={formData.keywords}
                  onChange={e => setFormData({...formData, keywords: e.target.value})}
                  placeholder="facial, rugas, tratamento"
                />
                <p className="text-[10px] text-text-secondary mt-1 italic">Tags que ajudam a IA a identificar a intenção de compra.</p>
              </div>

              {/* Benefícios */}
              <div>
                <label className="input-label">Principais Benefícios (um por linha)</label>
                <textarea 
                  className="input-field resize-none"
                  rows={4}
                  value={formData.benefits}
                  onChange={e => setFormData({...formData, benefits: e.target.value})}
                  placeholder="Reduz linhas de expressão&#10;Hidratação profunda&#10;Resultados em 7 dias"
                />
              </div>

              {/* Modal Footer */}
              <div className="pt-4 flex justify-end gap-3 border-t border-[var(--input-border)]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
                    Cancelar
                </button>
                <button type="submit" disabled={isSaving} className="btn-primary min-w-[140px]">
                    {isSaving ? <Loader className="animate-spin" size={18} /> : <><Save size={18} /> Salvar Produto</>}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};