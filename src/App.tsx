import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Layout } from "./components/Layout.tsx";
import { DashboardPage } from "./pages/DashboardPage.tsx";
// 1. Importe sua página de chat (que você acabou de renomear)
import ChatPage from "./pages/ChatPage.tsx"; 

// 2. Defina as rotas
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />, // A "casca" do layout
    children: [
      {
        path: "/", // Rota raiz (ex: /)
        element: <DashboardPage />, // Mostra o Dashboard
      },
      {
        path: "/conversas", // Rota (ex: /conversas)
        element: <ChatPage />, // Mostra sua UI de Chat
      },
      // {
      //   path: "/configuracoes",
      //   element: <div>Página de Configurações</div>, // Placeholder
      // },
      // {
      //   path: "/contatos",
      //   element: <div>Página de Contatos</div>, // Placeholder
      // },
    ],
  },
]);

function App() {
  // 3. Renderize o provedor de rotas
  return <RouterProvider router={router} />;
}

export default App;