import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Loader, CheckCircle, Building2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    tenantName: '', 
    password: '',
    confirmPassword: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    if (formData.password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (formData.tenantName.trim().length < 3) {
        setError('O nome da empresa deve ter pelo menos 3 caracteres.');
        return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          tenantName: formData.tenantName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = Array.isArray(errorData.message) 
            ? errorData.message[0] 
            : errorData.message;
        throw new Error(message || 'Erro ao criar conta.');
      }

      setSuccess(true);
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err: any) {
      console.error("Erro no cadastro:", err);
      setError(err.message || 'Ocorreu um erro ao tentar cadastrar.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-page p-4 font-sans transition-colors duration-300">
      
      <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl border border-border overflow-hidden transform transition-all">
        
        {/* Header */}
        <div className="p-8 text-center bg-surface border-b border-border relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-bl from-saas-blue/5 to-transparent pointer-events-none"></div>
          
          <div className="w-16 h-16 bg-saas-blue/10 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm relative z-10 border border-saas-blue/20">
             <User className="w-8 h-8 text-saas-blue" />
          </div>
          
          <h2 className="text-2xl font-black text-text-primary relative z-10 tracking-tight">Crie sua conta</h2>
          <p className="text-text-secondary mt-2 text-sm relative z-10">Comece a automatizar seu atendimento hoje.</p>
        </div>

        <div className="p-8">
          
          {success ? (
            <div className="flex flex-col items-center justify-center py-8 text-center animate-in fade-in zoom-in duration-300">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800">
                <CheckCircle size={32} />
              </div>
              <h3 className="text-xl font-bold text-text-primary">Cadastro realizado!</h3>
              <p className="text-text-secondary mt-2">Redirecionando para o login...</p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-lg text-sm text-red-600 dark:text-red-400 text-center animate-pulse">
                  {error}
                </div>
              )}

              {/* Nome da Empresa */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Nome da Empresa</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors">
                    <Building2 className="h-5 w-5 text-text-secondary group-focus-within:text-saas-blue" />
                  </div>
                  <input
                    type="text"
                    name="tenantName"
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-border rounded-xl bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-saas-blue/50 focus:border-saas-blue transition-all"
                    placeholder="Minha Loja Ltda"
                    value={formData.tenantName}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Nome do Usuário */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Seu Nome</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors">
                    <User className="h-5 w-5 text-text-secondary group-focus-within:text-saas-blue" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-border rounded-xl bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-saas-blue/50 focus:border-saas-blue transition-all"
                    placeholder="João Silva"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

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
                    placeholder="admin@empresa.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Senha */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Senha</label>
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

              {/* Confirmar Senha */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Confirmar Senha</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors">
                    <Lock className="h-5 w-5 text-text-secondary group-focus-within:text-saas-blue" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-border rounded-xl bg-input text-text-primary placeholder-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-saas-blue/50 focus:border-saas-blue transition-all"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center py-3 px-4 rounded-xl shadow-lg shadow-saas-blue/20 text-sm font-bold text-white bg-saas-blue hover:bg-saas-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-saas-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-6 active:scale-[0.98]"
              >
                {isLoading ? (
                  <Loader className="animate-spin h-5 w-5" />
                ) : (
                  <>
                    Criar Conta <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <div className="px-8 py-4 bg-page/50 border-t border-border text-center">
          <p className="text-sm text-text-secondary">
            Já tem uma conta?{' '}
            <Link to="/login" className="font-bold text-saas-blue hover:underline transition-colors">
              Fazer login
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};