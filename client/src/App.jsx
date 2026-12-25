import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SiteDataProvider } from "./context/SiteDataContext";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <SiteDataProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </SiteDataProvider>
      </AuthProvider>
    </HelmetProvider>
  );
}
