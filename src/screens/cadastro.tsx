import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
//import { db } from './firebase';

function App() {
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');

  // Keywords gerais
  const [keywords, setKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState('');

  // Sales Funnel
  const [salesFunnel, setSalesFunnel] = useState<any[]>([]);

  // Triggered Funnels
  const [triggeredFunnels, setTriggeredFunnels] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  // ---- Funções Keywords ----
  const handleAddKeyword = () => {
    if (newKeyword.trim() !== '') {
      setKeywords([...keywords, newKeyword]);
      setNewKeyword('');
    }
  };

  // ---- Funções Sales Funnel ----
  const handleAddFunnelStep = () => {
    const newStep = {
      step: salesFunnel.length + 1,
      type: 'text',
      text_fallback: '',
      audio_url: '',
      delayBefore: 1000,
      delayAfter: 1000
    };
    setSalesFunnel([...salesFunnel, newStep]);
  };

  const handleUpdateStep = (index: number, field: string, value: any) => {
    const updated = [...salesFunnel];
    updated[index][field] = value;
    setSalesFunnel(updated);
  };

  // ---- Funções Triggered Funnels ----
  const handleAddTriggeredFunnel = () => {
    setTriggeredFunnels([
      ...triggeredFunnels,
      {
        trigger_keywords: [],
        funnel: []
      }
    ]);
  };

  const handleAddTriggerKeyword = (funnelIndex: number, keyword: string) => {
    if (!keyword.trim()) return;
    const updated = [...triggeredFunnels];
    updated[funnelIndex].trigger_keywords.push(keyword);
    setTriggeredFunnels(updated);
  };

  const handleRemoveTriggerKeyword = (funnelIndex: number, keyword: string) => {
    const updated = [...triggeredFunnels];
    updated[funnelIndex].trigger_keywords = updated[funnelIndex].trigger_keywords.filter(
      (k: string) => k !== keyword
    );
    setTriggeredFunnels(updated);
  };

  const handleAddTriggerStep = (funnelIndex: number) => {
    const updated = [...triggeredFunnels];
    const steps = updated[funnelIndex].funnel;
    updated[funnelIndex].funnel.push({
      step: steps.length + 1,
      type: 'text',
      content: '',
      delayBefore: 1000,
      delayAfter: 1000
    });
    setTriggeredFunnels(updated);
  };

  const handleUpdateTriggerStep = (funnelIndex: number, stepIndex: number, field: string, value: any) => {
    const updated = [...triggeredFunnels];
    updated[funnelIndex].funnel[stepIndex][field] = value;
    setTriggeredFunnels(updated);
  };

  // ---- Salvar no Firestore ----
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName || !description) {
      setMessage('⚠️ Preencha o nome e a descrição.');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const productsCollectionRef = collection(db, "products");
      await addDoc(productsCollectionRef, {
        name: productName,
        description,
        keywords,
        salesFunnel,
        triggeredFunnels,
        createdAt: serverTimestamp()
      });

      setMessage('✅ Produto cadastrado com sucesso!');
      setProductName('');
      setDescription('');
      setKeywords([]);
      setSalesFunnel([]);
      setTriggeredFunnels([]);

    } catch (error) {
      console.error("Erro ao cadastrar produto: ", error);
      setMessage('❌ Ocorreu um erro ao cadastrar o produto.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-start p-8 font-sans">
      <div className="w-full max-w-4xl bg-white shadow-xl rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Cadastro de Produtos</h1>

        <form onSubmit={handleAddProduct} className="flex flex-col gap-6">
          {/* Informações básicas */}
          <input
            required
            type="text"
            placeholder="Nome do Produto"
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
          />

          <textarea
            required
            placeholder="Descrição"
            className="w-full p-3 border rounded-lg min-h-[100px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* Keywords */}
          <div className="p-5 border rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-3">Palavras-chave Gerais</h3>
            <div className="flex gap-2">
              <input
                
                type="text"
                placeholder="Nova palavra-chave"
                className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
              />
              <button
                type="button"
                onClick={handleAddKeyword}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                Adicionar
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {keywords.map((kw, i) => (
                <span key={i} className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm">
                  {kw}
                </span>
              ))}
            </div>
          </div>

          {/* Sales Funnel */}
          <div className="p-5 border rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-3">Funil de Vendas</h3>
            <button
              type="button"
              onClick={handleAddFunnelStep}
              className="mb-3 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              + Adicionar Step
            </button>

            {salesFunnel.map((step, i) => (
              <div key={i} className="border p-4 rounded-lg mb-3 bg-gray-50">
                <label className="block mb-2 font-medium">Tipo:</label>
                <select
                  value={step.type}
                  onChange={(e) => handleUpdateStep(i, 'type', e.target.value)}
                  className="w-full mb-2 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="text">Texto</option>
                  <option value="audio">Áudio</option>
                  <option value="image">Imagem</option>
                  <option value="document">Documento</option>
                </select>

                <textarea
                  placeholder="Texto / URL / Conteúdo"
                  value={step.text_fallback}
                  onChange={(e) => handleUpdateStep(i, 'text_fallback', e.target.value)}
                  className="w-full p-2 border rounded-lg mb-2"
                />

                <div className="flex gap-2">
                  <input
                    required
                    type="number"
                    placeholder="Delay Before"
                    className="w-1/2 p-2 border rounded-lg"
                    value={step.delayBefore}
                    onChange={(e) => handleUpdateStep(i, 'delayBefore', parseInt(e.target.value))}
                  />
                  <input
                    required
                    type="number"
                    placeholder="Delay After"
                    className="w-1/2 p-2 border rounded-lg"
                    value={step.delayAfter}
                    onChange={(e) => handleUpdateStep(i, 'delayAfter', parseInt(e.target.value))}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Triggered Funnels */}
          <div className="p-5 border rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-3">Triggered Funnels</h3>
            <button
              type="button"
              onClick={handleAddTriggeredFunnel}
              className="mb-3 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              + Adicionar Trigger
            </button>

            {triggeredFunnels.map((trigger, fi) => (
              <div key={fi} className="border-2 border-blue-400 p-4 rounded-xl mb-4 bg-blue-50">
                <h4 className="font-bold text-blue-800 mb-2">Trigger {fi + 1}</h4>

                {/* Trigger Keywords */}
                <div className="mb-3">
                  <h5 className="font-medium">Palavras-chave do Trigger</h5>
                  <div className="flex gap-2 mt-2">
                    <input
                      
                      type="text"
                      placeholder="Nova palavra-chave"
                      className="w-full p-2 border rounded-lg"
                      value={trigger.newKeyword || ""}
                      onChange={(e) => {
                        const updated = [...triggeredFunnels];
                        updated[fi].newKeyword = e.target.value;
                        setTriggeredFunnels(updated);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (trigger.newKeyword?.trim()) {
                            handleAddTriggerKeyword(fi, trigger.newKeyword);
                            const updated = [...triggeredFunnels];
                            updated[fi].newKeyword = "";
                            setTriggeredFunnels(updated);
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-700 transition"
                      onClick={() => {
                        if (trigger.newKeyword?.trim()) {
                          handleAddTriggerKeyword(fi, trigger.newKeyword);
                          const updated = [...triggeredFunnels];
                          updated[fi].newKeyword = "";
                          setTriggeredFunnels(updated);
                        }
                      }}
                    >
                      Adicionar
                    </button>
                  </div>

                  {/* Lista de palavras */}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {trigger.trigger_keywords.map((kw: string, i: number) => (
                      <span
                        key={i}
                        className="flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm"
                      >
                        {kw}
                        <button
                          type="button"
                          onClick={() => handleRemoveTriggerKeyword(fi, kw)}
                          className="ml-2 text-red-600 hover:text-red-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>


                {/* Funnel Steps dentro do Trigger */}
                <button
                  type="button"
                  onClick={() => handleAddTriggerStep(fi)}
                  className="mb-3 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                >
                  + Adicionar Step
                </button>

                {trigger.funnel.map((step: any, si: number) => (
                  <div key={si} className="border p-4 rounded-lg mb-2 bg-purple-50">
                    <label className="block mb-2 font-medium">Tipo:</label>
                    <select
                      value={step.type}
                      onChange={(e) => handleUpdateTriggerStep(fi, si, 'type', e.target.value)}
                      className="w-full mb-2 p-2 border rounded-lg"
                    >
                      <option value="text">Texto</option>
                      <option value="audio">Áudio</option>
                      <option value="image">Imagem</option>
                      <option value="document">Documento</option>
                    </select>

                    <textarea
                      placeholder="Texto / URL / Conteúdo"
                      value={step.content}
                      onChange={(e) => handleUpdateTriggerStep(fi, si, 'content', e.target.value)}
                      className="w-full p-2 border rounded-lg mb-2"
                    />

                    <div className="flex gap-2">
                      <input
                        required
                        type="number"
                        placeholder="Delay Before"
                        className="w-1/2 p-2 border rounded-lg"
                        value={step.delayBefore}
                        onChange={(e) => handleUpdateTriggerStep(fi, si, 'delayBefore', parseInt(e.target.value))}
                      />
                      <input
                        required
                        type="number"
                        placeholder="Delay After"
                        className="w-1/2 p-2 border rounded-lg"
                        value={step.delayAfter}
                        onChange={(e) => handleUpdateTriggerStep(fi, si, 'delayAfter', parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            {isLoading ? '⏳ Cadastrando...' : '✅ Cadastrar Produto'}
          </button>
        </form>

        {message && (
          <p className="mt-4 text-center font-medium text-lg">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
