import { Route, Routes } from "react-router-dom";
import { Suspense, lazy } from "react"; // 1. Importar Lazy e Suspense
import { AuthProvider } from "./auth/AuthContext.tsx";
import { PrivateRoute } from "./auth/PrivateRoute.tsx";

// 2. Importações Dinâmicas (Lazy Loading)
// Isso faz seu site carregar MUITO mais rápido para quem visita a Landing Page
const Layout = lazy(() =>
  import("./components/Layout.tsx").then((module) => ({
    default: module.Layout,
  })),
);
const DashboardPage = lazy(() =>
  import("./pages/DashboardPage.tsx").then((module) => ({
    default: module.DashboardPage,
  })),
);
const ChatPage = lazy(() => import("./pages/ChatPage.tsx"));
const FunnelsPage = lazy(() =>
  import("./pages/FunnelsPage.tsx").then((module) => ({
    default: module.FunnelsPage,
  })),
);

const ProductsPage = lazy(() =>
  import("./pages/ProductsPage.tsx").then((module) => ({
    default: module.ProductsPage,
  })),
);
const SettingsPage = lazy(() =>
  import("./pages/SettingsPage.tsx").then((module) => ({
    default: module.SettingsPage,
  })),
);
const ContactsPage = lazy(() =>
  import("./pages/ContactsPage.tsx").then((module) => ({
    default: module.ContactsPage,
  })),
);
const ProfilePage = lazy(() =>
  import("./pages/Profile.tsx").then((module) => ({
    default: module.ProfilePage,
  })),
);
const ChangePasswordPage = lazy(() =>
  import("./pages/ChangePasswordPage.tsx").then((module) => ({
    default: module.ChangePasswordPage,
  })),
);
const TemplatesPage = lazy(() =>
  import("./pages/TemplatesPage.tsx").then((module) => ({
    default: module.TemplatesPage,
  })),
);
const BulkMessagePage = lazy(() =>
  import("./pages/BulkMessagePage.tsx").then((module) => ({
    default: module.BulkMessagePage,
  })),
);

const AdminPage = lazy(() =>
  import("./pages/admin/AdminPage.tsx").then((module) => ({
    default: module.AdminPage,
  })),
);

const HelpCenterPage = lazy(() =>
  import("./pages/HelpCenterPage.tsx").then((module) => ({
    default: module.HelpCenterPage,
  })),
);

// Importação esta como default, então não precisa do .then
const CheckoutForm = lazy(() => import("./pages/Checkout.tsx"));
//const TypebotBuilderPage = lazy(() => import('./pages/TypebotBuilderPage'));
 

// Páginas leves podem ser importadas normal
import { LoginPage } from "./pages/LoginPage.tsx";

import PrivacyPolicyPage from "./components/PrivacyPolicy.tsx";
import { TermsOfUse } from "./components/termOfUse.tsx";
import { LandingPage } from "./pages/LandingPage.tsx";
import { PublicOnlyRoute } from "./auth/PublicOnlyRoute.tsx";
import { Toaster } from "./ui/toast.tsx";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage.tsx";
import { ResetPasswordPage } from "./pages/ResetPasswordPage.tsx";
import { AgreementGuard } from "./components/AgreementGuard.tsx";



function App() {
  return (
    <AuthProvider>
      {/* Suspense mostra algo enquanto as páginas pesadas carregam */}
      <Suspense
        fallback={
          <div className="flex h-screen items-center justify-center">
            Carregando...
          </div>
        }
      >
        <Routes>
          {/* --- ROTAS PÚBLICAS (Mas se tiver logado, vai pro dashboard) --- */}
          <Route
            path="/"
            element={
              <PublicOnlyRoute>
                <LandingPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />

          <Route 
            path="/forgot-password" 
            element={
              <PublicOnlyRoute>
                <ForgotPasswordPage />
              </PublicOnlyRoute>} />
          
          <Route 
            path="/reset-password" 
            element={
              <PublicOnlyRoute>
                <ResetPasswordPage />
              </PublicOnlyRoute>} />



          {/* Rota Pública que DEVE ser acessível mesmo logado */}
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-use" element={<TermsOfUse />} />
          {/* Rotas da Central de Ajuda (Públicas para indexação SEO do Google) */}
          <Route path="/help" element={<HelpCenterPage />} />
          <Route path="/help/:articleId" element={<HelpCenterPage />} />

          {/* Rota de administração de planos, acessível mesmo para usuários logados, mas só para super admin */}
          <Route path="/super-admin-plans" element={<AdminPage />} />

          
          {/* ROTA DO CHECKOUT */}
          <Route path="/checkout" element={<CheckoutForm />} />
          {/* ========================================= */}

          {/* --- ROTAS PRIVADAS --- */}
          <Route element={<PrivateRoute />}>
            <Route element={
              <AgreementGuard>
                <Layout />
              </AgreementGuard>
            }>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/funnels" element={<FunnelsPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/contacts" element={<ContactsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/change-password" element={<ChangePasswordPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/bulk-message" element={<BulkMessagePage />} />
              {/* <Route path="/visual-builder" element={<TypebotBuilderPage />} /> */}

            </Route>
          </Route>

          {/* Rota 404 */}
          <Route
            path="*"
            element={
              <p className="p-8 text-center">404: Página não encontrada</p>
            }
          />
        </Routes>
        <Toaster />
      </Suspense>
    </AuthProvider>
  );
}

export default App;
