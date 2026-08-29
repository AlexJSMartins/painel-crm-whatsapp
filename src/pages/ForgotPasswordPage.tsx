import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Loader2, CheckCircle, ArrowLeft } from 'lucide-react';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/user/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) throw new Error('Erro ao processar solicitação');
      
      setIsSuccess(true);
    } catch (err) {
      setError('Ocorreu um erro. Tente novamente mais tarde.');
    } finally {
      setIsLoading(false);
    }
  };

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
            Recuperar Acesso
          </h2>
          <p className="text-slate-50 mt-2 text-sm relative z-10">
            Enviaremos as instruções para o seu e-mail.
          </p>
        </div>

        {/* Corpo */}
        <div className="p-8 bg-orange-300/40">
          {isSuccess ? (
            <div className="text-center animate-in fade-in zoom-in duration-500">
              <div className="w-16 h-16 bg-green-500/20 border border-green-500/30 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/20">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-2">E-mail Enviado!</h3>
              <p className="text-text-secondary text-sm mb-6 leading-relaxed">
                Se o e-mail <strong>{email}</strong> estiver cadastrado, você receberá um link de recuperação em instantes. Verifique também sua caixa de spam.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-lg text-sm text-red-600 dark:text-red-400 text-center animate-pulse">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">E-mail Cadastrado</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors">
                    <Mail className="h-5 w-5 text-text-secondary group-focus-within:text-saas-blue" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-border rounded-xl bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-saas-blue/50 focus:border-saas-blue transition-all"
                    placeholder="seu@email.com"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !email}
                className="w-full flex items-center justify-center py-3 px-4 rounded-xl shadow-lg shadow-saas-blue/20 text-sm font-bold text-white bg-saas-blue hover:bg-saas-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-saas-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-6 active:scale-[0.98]"
              >
                {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : 'ENVIAR LINK DE RECUPERAÇÃO'}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="text-center mt-4">
        <Link to="/login" className="flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors">
          <ArrowLeft size={16} /> Voltar para o Login
        </Link>
      </div>
    </div>
  );
};