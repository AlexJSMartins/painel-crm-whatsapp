// src/pages/LoginPage.tsx
import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.tsx';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Email ou senha inválidos.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-tr from-orange-400 to-blue-900 p-4 font-sans transition-colors duration-300">

      <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl border border-border overflow-hidden transform transition-all mb-6">

        {/* Header */}
        <div className="p-8 text-center bg-surface border-b border-border relative overflow-hidden">
          {/* Gradiente sutil usando o seu novo Laranja de destaque */}
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-800 to-orange-300 pointer-events-none"></div>

          {/* Contêiner da Logo - Aumentamos o brilho para destacar o logo sem fundo */}
          <div className="w-18 h-18 bg-gradient-to-tr from-white to-orange-200 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm relative z-10 border border-orange-500/20">
            <img
              src="/logo.svg"
              alt="Logo Super Facilita"
              className="w-28 h-28 object-contain transform hover:scale-110 transition-transform duration-300"
            />
            <h1 className="text-xl font-bold text-text-primary relative z-10">Super Facilita Chat</h1>
          </div>

          <h2 className="text-2xl font-black text-text-primary relative z-10 tracking-tight">
            Bem-vindo!
          </h2>
          <p className="text-slate-50 mt-2 text-sm relative z-10">
            Acesse seu painel de atendimento.
          </p>
        </div>

        {/* Formulário */}
        <div className="p-8 bg-orange-300/40">
          <form onSubmit={handleLogin} className="space-y-5">

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-lg text-sm text-red-600 dark:text-red-400 text-center animate-pulse">
                {error}
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">E-mail</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors">
                  <Mail className="h-5 w-5 text-text-secondary group-focus-within:text-saas-blue" />
                </div>
                <input
                  type="email"
                  name="email"
                  required
                  className="block w-full pl-10 pr-3 py-2.5 border border-border rounded-xl bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-saas-blue/50 focus:border-saas-blue transition-all"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Senha */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Senha</label>
                <a href="forgot-password" className="text-xs text-saas-blue hover:underline">Esqueceu a senha?</a>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors">
                  <Lock className="h-5 w-5 text-text-secondary group-focus-within:text-saas-blue" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  className="block w-full pl-10 pr-10 py-2.5 border border-border rounded-xl bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-saas-blue/50 focus:border-saas-blue transition-all"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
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

            {/* Botão Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center py-3 px-4 rounded-xl shadow-lg shadow-saas-blue/20 text-sm font-bold text-white bg-saas-blue hover:bg-saas-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-saas-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-6 active:scale-[0.98]"
            >
              {isLoading ? (
                <Loader className="animate-spin h-5 w-5" />
              ) : (
                <>
                  Entrar <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>


      </div>


      <div className="text-center space-x-4 mt-8 flex items-center justify-center">
        <Link
          to="/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-text-secondary hover:text-text-primary transition-colors"
        >
          Política de Privacidade
        </Link>

        <span className="text-text-secondary/30">•</span>

        <Link
          to="/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-text-secondary hover:text-text-primary transition-colors"
        >
          Termos de Uso
        </Link>
      </div>

    </div>
  );
};