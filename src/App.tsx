import { Footer, Navbar } from "@/components/layout";
import { Toaster } from "@/components/ui";
import {
  HomePage,
  IdentifyGemsPage,
  PricePredictionsPage,
  SignInPage,
  SignUpPage,
} from "@/pages";
import { Route, Routes } from "react-router-dom";

function App() {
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
