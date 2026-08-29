import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Lock, Loader2, Eye, EyeOff, AlertTriangle } from 'lucide-react';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/user/reset-password`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Erro ao redefinir senha');
      
      alert('Senha alterada com sucesso! Faça login com sua nova senha.');
      navigate('/login');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Estado de Link Inválido ou Ausente
  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-tr from-orange-400 to-blue-900 p-4 font-sans transition-colors duration-300">
        <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl border border-border overflow-hidden text-center p-8">
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">Link Inválido</h2>
          <p className="text-text-secondary text-sm mb-6">
            O link de recuperação de senha está quebrado, expirou (válido por 1 hora) ou está faltando o token de segurança na URL.
          </p>
          <button 
            onClick={() => navigate('/forgot-password')} 
            className="w-full py-3 rounded-xl font-bold text-white bg-saas-blue hover:bg-saas-blue/90 transition-all shadow-lg shadow-saas-blue/20"
          >
            SOLICITAR NOVO LINK
          </button>
        </div>
      </div>
    );
  }

  // Estado Normal (Digitando a nova senha)
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-tr from-orange-400 to-blue-900 p-4 font-sans transition-colors duration-300">
      <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl border border-border overflow-hidden transform transition-all mb-6">
        
        {/* Header (Igual ao Login) */}
        <div className="p-8 text-center bg-surface border-b border-border relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-800 to-orange-300 pointer-events-none"></div>
          
          <div className="w-18 h-18 bg-gradient-to-tr from-white to-orange-200 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm relative z-10 border border-orange-500/20">
            <img src="/logo.svg" alt="Logo Super Facilita" className="w-28 h-28 object-contain transform hover:scale-110 transition-transform duration-300" />
          </div>

          <h2 className="text-2xl font-black text-text-primary relative z-10 tracking-tight">
            Criar Nova Senha
          </h2>
          <p className="text-slate-50 mt-2 text-sm relative z-10">
            Digite sua nova senha para acessar o painel.
          </p>
        </div>

        {/* Formulário */}
        <div className="p-8 bg-orange-300/40">
          <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-lg text-sm text-red-600 dark:text-red-400 text-center animate-pulse">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Nova Senha</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors">
                  <Lock className="h-5 w-5 text-text-secondary group-focus-within:text-saas-blue" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-10 py-2.5 border border-border rounded-xl bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-saas-blue/50 focus:border-saas-blue transition-all"
                  placeholder="Mínimo 6 caracteres"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !password}
              className="w-full flex items-center justify-center py-3 px-4 rounded-xl shadow-lg shadow-saas-blue/20 text-sm font-bold text-white bg-saas-blue hover:bg-saas-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-saas-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-6 active:scale-[0.98]"
            >
              {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'SALVAR E ENTRAR'}
            </button>
          </form>
        </div>
      </div>

      <div className="text-center mt-4">
        <Link to="/login" className="text-sm font-medium text-white/80 hover:text-white transition-colors">
          Cancelar e voltar ao Login
        </Link>
      </div>
    </div>
  );
};