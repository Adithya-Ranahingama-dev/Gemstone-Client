import { Footer, Navbar } from "@/components/layout";
import { Toaster } from "@/components/ui";
import { clearStoredAuth, getMe, persistUserProfile } from "@/lib/api/auth";
import {
  HomePage,
  IdentifyGemsPage,
  PricePredictionsPage,
  SignInPage,
  SignUpPage,
} from "@/pages";
import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";

function App() {
  const [, setAuthRefreshTick] = useState(0);

  useEffect(() => {
    let isActive = true;

    const checkStoredToken = async () => {
      const token = localStorage.getItem("auth_token");

      if (!token) {
        if (isActive) {
          setAuthRefreshTick((current) => current + 1);
        }
        return;
      }

      try {
        const me = await getMe(token);

        if (isActive && me) {
          persistUserProfile(me);
        }
      } catch {
        if (isActive) {
          clearStoredAuth();
        }
      } finally {
        if (isActive) {
          setAuthRefreshTick((current) => current + 1);
        }
      }
    };

    void checkStoredToken();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/identify-gems" element={<IdentifyGemsPage />} />
        <Route path="/price-predictions" element={<PricePredictionsPage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Footer />
      <Toaster richColors={false} />
    </div>
  );
}

export default App;
