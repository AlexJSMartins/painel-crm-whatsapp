import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout.tsx";
import PrivacyPolicyPage from "./components/PrivacyPolicy.tsx";
import { DashboardPage } from "./pages/DashboardPage.tsx";
// 1. Importe sua página de chat (que você acabou de renomear)
import ChatPage from "./pages/ChatPage.tsx"; 
import { FunnelsPage } from "./pages/FunnelsPage.tsx";
import { ProductsPage } from "./pages/ProductsPage.tsx";
import { SettingsPage } from "./pages/SettingsPage.tsx";
import { ContactsPage } from "./pages/ContactsPage.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { RegisterPage } from "./pages/RegisterPage.tsx";
import { AuthProvider } from "./auth/AuthContext.tsx";
import { ProfilePage } from "./pages/Profile.tsx";


import { PrivateRoute } from "./auth/PrivateRoute.tsx";
import { ChangePasswordPage } from "./pages/ChangePasswordPage.tsx";

function App() {
  // 3. Renderize o provedor de rotas
  return <AuthProvider>
    <Routes>
      {/* Rotas Públicas */}
        
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

        {/* Rotas Privadas (Protegidas pelo PrivateRoute) */}
        <Route element={<PrivateRoute />}>

          <Route element={<Layout />}>
           <Route path="/dashboard" element={<DashboardPage />} />
           <Route path="/chat" element={<ChatPage />} />
           <Route path="/funnels" element={<FunnelsPage />} />
           <Route path="/products" element={<ProductsPage />} />
           <Route path="/settings" element={<SettingsPage />} />
           <Route path="/contacts" element={<ContactsPage />} />
           <Route path="/profile" element={<ProfilePage />} />
           <Route path="/change-password" element={<ChangePasswordPage />} />
           

           {/* Redirecionamento da raiz para o dashboard se logado */}
           <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>
         {/* Rota 404 (Opcional) */}
        <Route path="*" element={<p className="p-8 text-center">404: Página não encontrada</p>} />
    </Routes>
  </AuthProvider>;
}

export default App;

