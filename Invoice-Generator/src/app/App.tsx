import { BrowserRouter } from "react-router-dom";
import Providers from "./providers";
import { AuthProvider } from "../features/auth/hooks/useAuth";
import AppRouter from "./router";

export default function App() {
  return (
    <BrowserRouter>
      <Providers>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </Providers>
    </BrowserRouter>
  );
}
