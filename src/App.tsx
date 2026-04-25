import { Footer, Navbar } from "@/components/layout";
import { Toaster } from "@/components/ui";
import { clearStoredAuth, getMe, persistUserProfile } from "@/lib/api/auth";
import {
  AdminDashboardPage,
  HomePage,
  IdentifyGemsPage,
  MyPredictionsPage,
  PricePredictionsPage,
  SignInPage,
  SignUpPage,
} from "@/pages";
import { type ReactNode, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

type UserOnlyRouteProps = {
  children: ReactNode;
};

function UserOnlyRoute({ children }: UserOnlyRouteProps) {
  const token = localStorage.getItem("auth_token");
  const role = localStorage.getItem("auth_role")?.trim().toLowerCase();

  if (!token) {
    return <Navigate to="/sign-in" replace />;
  }

  if (role !== "user") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AdminOnlyRoute({ children }: UserOnlyRouteProps) {
  const token = localStorage.getItem("auth_token");
  const role = localStorage.getItem("auth_role")?.trim().toLowerCase();

  if (!token) {
    return <Navigate to="/sign-in" replace />;
  }

  if (role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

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
        <Route
          path="/my-predictions"
          element={
            <UserOnlyRoute>
              <MyPredictionsPage />
            </UserOnlyRoute>
          }
        />
        <Route
          path="/admin"
          element={<Navigate to="/admin/dashboard" replace />}
        />
        <Route
          path="/admin/dashboard"
          element={
            <AdminOnlyRoute>
              <AdminDashboardPage />
            </AdminOnlyRoute>
          }
        />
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
