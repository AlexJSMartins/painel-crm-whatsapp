// src/pages/ProductsPage.tsx
import React, { useState, useEffect } from 'react';
import { 
  Edit, Trash, Plus, X, Save, ShoppingBag, Check, Link as LinkIcon, 
  Search, Package, Store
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

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]); // Lista de lojas
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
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
    tenantId: '', // Agora selecionado via Dropdown
  });

  // --- AÇÕES DE API ---

  // 1. Buscar Lojas (Tenants) para o Dropdown
  const fetchTenants = async () => {
    const token = localStorage.getItem('crm_token');
    if (!token) return;

    try {
        // Ajuste a rota conforme seu backend (ex: /tenant ou /user/tenants)
        const response = await fetch(`${API_URL}/tenant`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
            const data = await response.json();
            // Se o backend retornar um array direto ou um objeto com array
            const tenantsList = Array.isArray(data) ? data : (data.tenants || []);
            setTenants(tenantsList);
            
            // Se houver apenas uma loja, seleciona automaticamente
            if (tenantsList.length === 1) {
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
    const token = localStorage.getItem('crm_token');

    if (!token) {
        setIsLoading(false);
        return;
    }

    try {
        const response = await fetch(`${API_URL}/product`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            }
        });

        if (response.status === 401) {
            localStorage.removeItem('crm_token');
            return;
        }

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
    const token = localStorage.getItem('crm_token');
    try {
      await fetch(`${API_URL}/product/${id}`, { 
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchProducts(); 
    } catch (error) {
      alert("Erro ao excluir");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('crm_token');
    
    // Validação extra
    if (!formData.tenantId) {
        alert("Por favor, selecione a loja vinculada ao produto.");
        return;
    }

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        checkoutUrl: formData.checkoutUrl,
        keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k),
        benefits: formData.benefits.split('\n').map(b => b.trim()).filter(b => b),
        tenantId: formData.tenantId, // ID da loja selecionada
      };

      const url = editingId ? `${API_URL}/product/${editingId}` : `${API_URL}/product`;
      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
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
    // Se já tiver tenants carregados e houver apenas um, pré-seleciona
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
      tenantId: product.tenantId || (tenants.length === 1 ? tenants[0].id : ''),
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

  // Filtro Local
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.keywords.some(k => k.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Carrega tenants e produtos ao montar
  useEffect(() => {
    fetchTenants();
    fetchProducts();
  }, []);

  return (
    <div className="p-6 lg:p-10 h-full overflow-y-auto bg-page text-text-primary transition-colors duration-200">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2 text-text-primary tracking-tight">
            Produtos
          </h1>
          <p className="text-text-secondary mt-1">Gerencie seu catálogo para vendas automáticas.</p>
        </div>
        <button 
          onClick={openNewModal}
          className="flex items-center gap-2 bg-saas-blue hover:bg-saas-blue/90 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-saas-blue/20 transition-all active:scale-95 font-medium"
        >
          <Plus size={20} />
          Novo Produto
        </button>
      </div>

      {/* Barra de Pesquisa */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
          <input
            type="text"
            placeholder="Buscar produto..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-input text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all placeholder-text-secondary/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Lista de Produtos */}
      {isLoading ? (
        <div className="flex justify-center py-20 text-text-secondary animate-pulse">Carregando produtos...</div>
      ) : filteredProducts.length === 0 ? (
         <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl bg-surface/50">
            <Package className="mx-auto mb-4 text-text-secondary opacity-30" size={48} />
            <h3 className="text-lg font-bold text-text-primary">Nenhum produto encontrado</h3>
            <p className="text-text-secondary mt-1">Cadastre seus produtos para começar a vender.</p>
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-surface border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col group relative overflow-hidden">
              
              <div className="absolute top-0 left-0 w-1 h-full bg-saas-orange opacity-0 group-hover:opacity-100 transition-opacity"></div>

              <div className="flex justify-between items-start mb-3 pl-2">
                <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg truncate text-text-primary">{product.name}</h3>
                    {product.checkoutUrl && (
                        <a href={product.checkoutUrl} target="_blank" rel="noreferrer" className="text-xs text-saas-blue hover:underline flex items-center gap-1 mt-1 font-medium">
                            <LinkIcon size={12} /> Link de Checkout
                        </a>
                    )}
                </div>
                <div className="flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEditModal(product)} className="text-text-secondary hover:text-saas-blue p-2 hover:bg-page rounded-lg transition-colors"><Edit size={18} /></button>
                  <button onClick={() => handleDelete(product.id)} className="text-text-secondary hover:text-red-500 p-2 hover:bg-page rounded-lg transition-colors"><Trash size={18} /></button>
                </div>
              </div>

              <p className="text-sm text-text-secondary mb-4 line-clamp-3 flex-1 pl-2 leading-relaxed">
                {product.description || "Sem descrição"}
              </p>
              
              {/* Benefícios (Preview) */}
              {product.benefits && product.benefits.length > 0 && (
                  <div className="mb-4 space-y-1.5 pl-2 bg-page/50 p-2 rounded-lg border border-border/50">
                      <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1">Destaques</p>
                      {product.benefits.slice(0, 2).map((b, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-text-primary">
                              <Check size={12} className="text-green-500 mt-0.5 flex-shrink-0" />
                              <span className="truncate">{b}</span>
                          </div>
                      ))}
                      {product.benefits.length > 2 && <p className="text-[10px] text-text-secondary pl-5 italic">...e mais {product.benefits.length - 2}</p>}
                  </div>
              )}

              <div className="pt-3 mt-auto pl-2 flex justify-between items-center border-t border-border/50">
                  <div className="flex flex-wrap gap-1.5">
                    {product.keywords?.slice(0, 3).map((kw, i) => (
                    <span key={i} className="text-[10px] bg-page border border-border text-text-secondary px-2 py-0.5 rounded-full">
                        #{kw}
                    </span>
                    ))}
                  </div>
                  {/* Nome da Loja no Card (Opcional, se tiver os dados populados) */}
                  {/* <span className="text-[10px] text-text-secondary flex items-center gap-1"><Store size={10}/> {product.tenantName}</span> */}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-surface w-full max-w-lg rounded-2xl shadow-2xl flex flex-col my-8 border border-border overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-border flex justify-between items-center bg-page/50">
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-saas-orange/10 text-saas-orange rounded-lg">
                      <ShoppingBag size={20} />
                  </div>
                  <h2 className="text-lg font-bold text-text-primary">{editingId ? 'Editar Produto' : 'Novo Produto'}</h2>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-text-secondary hover:text-text-primary p-1 hover:bg-page rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
              
              {/* --- DROPDOWN DE LOJAS (TENANTS) --- */}
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary flex items-center gap-2">
                    <Store size={16} /> Loja Vinculada
                </label>
                <div className="relative">
                    <select
                        required
                        className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all appearance-none cursor-pointer"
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
                    {/* Seta customizada do select para ficar bonito */}
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                </div>
                {tenants.length === 0 && (
                    <p className="text-xs text-red-500 mt-1">Nenhuma loja encontrada. Crie uma loja primeiro.</p>
                )}
              </div>

              {/* Nome */}
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Nome do Produto</label>
                <input 
                  type="text" 
                  required
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all placeholder-text-secondary/40"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: Sérum Facial"
                />
              </div>

              {/* Descrição */}
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Descrição (Para a IA)</label>
                <textarea 
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all placeholder-text-secondary/40 resize-none"
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Descreva o produto e seus diferenciais..."
                />
              </div>

              {/* Checkout URL */}
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Link de Checkout</label>
                <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
                    <input 
                    type="url" 
                    className="w-full rounded-xl border border-border bg-input pl-10 pr-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all placeholder-text-secondary/40 font-mono text-sm"
                    value={formData.checkoutUrl}
                    onChange={e => setFormData({...formData, checkoutUrl: e.target.value})}
                    placeholder="https://pay.kiwify..."
                    />
                </div>
              </div>

              {/* Palavras-chave */}
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Palavras-chave (separadas por vírgula)</label>
                <input 
                  type="text" 
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all placeholder-text-secondary/40"
                  value={formData.keywords}
                  onChange={e => setFormData({...formData, keywords: e.target.value})}
                  placeholder="botox, pele, rugas"
                />
                <p className="text-[10px] text-text-secondary mt-1">Termos que a IA vai monitorar para oferecer este produto.</p>
              </div>

              {/* Benefícios */}
              <div>
                <label className="block text-sm font-medium mb-1.5 text-text-secondary">Benefícios (um por linha)</label>
                <textarea 
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-text-primary focus:ring-2 focus:ring-saas-blue/50 outline-none transition-all placeholder-text-secondary/40 resize-none"
                  rows={4}
                  value={formData.benefits}
                  onChange={e => setFormData({...formData, benefits: e.target.value})}
                  placeholder="Clareia manchas&#10;Reduz rugas&#10;Fácil aplicação"
                />
              </div>

              {/* Footer Actions */}
              <div className="pt-4 flex justify-end gap-3 border-t border-border mt-2">
                <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl text-text-secondary hover:bg-page transition-colors font-medium text-sm"
                >
                    Cancelar
                </button>
                <button 
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-saas-blue text-white hover:bg-saas-blue/90 transition-all shadow-lg shadow-saas-blue/20 font-medium text-sm active:scale-95"
                >
                    <Save size={18} />
                    Salvar Produto
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};