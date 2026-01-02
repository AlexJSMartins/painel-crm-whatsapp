import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  Lock, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';

// URL da API (mesma lógica do socket.ts)
const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:3000';

// --- COMPONENTE DE INPUT DE SENHA REUTILIZÁVEL ---
// Equivalente ao _buildPasswordField do Flutter
interface PasswordInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  error?: string;
}

const PasswordInput = ({ label, value, onChange, placeholder, error }: PasswordInputProps) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Lock size={18} className="text-slate-400" />
        </div>
        
        <input
          type={showPassword ? "text" : "password"}
          className={`
            w-full pl-10 pr-10 py-3 rounded-xl border bg-white dark:bg-[#1a2e2e] 
            text-slate-900 dark:text-white placeholder-slate-400 
            focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none
            ${error ? 'border-red-500' : 'border-slate-200 dark:border-white/10'}
          `}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

// --- TELA PRINCIPAL ---

export const ChangePasswordPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Estados do Formulário
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Estados de UI
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Validação simples
  const validate = (): boolean => {
    if (!currentPassword) {
      setErrorMessage("Digite a senha atual.");
      return false;
    }
    if (newPassword.length < 6) {
      setErrorMessage("A nova senha deve ter no mínimo 6 caracteres.");
      return false;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("A confirmação da senha não confere.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!validate()) return;

    setIsLoading(true);

    try {
      const token = localStorage.getItem('crm_token');
      if (!token) throw new Error("Sessão expirada. Faça login novamente.");

      // Chamada API (Equivalente ao apiService.patch('/user/change-password'))
      const response = await fetch(`${API_URL}/user/change-password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        // Tratamento de erro similar ao Flutter (captura mensagem do backend)
        const msg = data.message || 'Erro ao alterar senha';
        throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
      }

      // Sucesso
      setSuccessMessage("Senha alterada com sucesso!");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      // Delay para voltar à tela anterior (opcional, para usuário ler a mensagem)
      setTimeout(() => {
        navigate(-1);
      }, 1500);

    } catch (error: any) {
      setErrorMessage(error.message || "Ocorreu um erro inesperado.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header com Botão Voltar */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors text-slate-600 dark:text-slate-300"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          Alterar Senha
        </h1>
      </div>

      {/* Card Principal */}
      <div className="bg-white dark:bg-[#1a2e2e] rounded-2xl shadow-sm border border-slate-100 dark:border-white/5 p-6 sm:p-8">
        
        {/* Título da Seção (Estilo Flutter) */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
            Segurança
          </h2>
          <p className="text-slate-500 dark:text-slate-400">
            Crie uma nova senha forte para proteger sua conta.
          </p>
        </div>

        {/* Feedback de Erro/Sucesso (Equivalente ao SnackBar) */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 flex items-start gap-3">
            <AlertCircle className="text-red-500 mt-0.5" size={20} />
            <p className="text-sm text-red-600 dark:text-red-400 font-medium">{errorMessage}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/30 flex items-start gap-3">
            <CheckCircle className="text-green-500 mt-0.5" size={20} />
            <p className="text-sm text-green-600 dark:text-green-400 font-medium">{successMessage}</p>
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleSubmit}>
          
          <PasswordInput 
            label="Senha Atual"
            value={currentPassword}
            onChange={setCurrentPassword}
            placeholder="Digite sua senha atual"
          />

          <PasswordInput 
            label="Nova Senha"
            value={newPassword}
            onChange={setNewPassword}
            placeholder="Mínimo de 6 caracteres"
          />

          <PasswordInput 
            label="Confirmar Nova Senha"
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Repita a nova senha"
            error={
              confirmPassword && confirmPassword !== newPassword 
                ? "As senhas não conferem" 
                : undefined
            }
          />

          <div className="mt-8">
            <button
              type="submit"
              disabled={isLoading}
              className={`
                w-full py-3.5 px-4 rounded-xl text-white font-bold text-base
                flex items-center justify-center gap-2 transition-all shadow-md
                ${isLoading 
                  ? 'bg-slate-400 cursor-not-allowed' 
                  : 'bg-primary hover:bg-primary/90 active:scale-[0.99] shadow-primary/25'
                }
              `}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processando...</span>
                </>
              ) : (
                "ALTERAR SENHA"
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};