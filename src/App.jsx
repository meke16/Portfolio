import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { FirestorePortfolioProvider } from "./context/FirestorePortfolioContext";
import { PublicLayout } from "./pages/PublicLayout";
import Admin from "./pages/Admin";
import TestimonialFormPage from "./pages/TestimonialFormPage";

function App() {
  return (
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <FirestorePortfolioProvider>
        <Routes>
          <Route path="/admin/*" element={<Admin />} />
          <Route path="/testimonials/write" element={<TestimonialFormPage />} />
          <Route path="/*" element={<PublicLayout />} />
        </Routes>
      </FirestorePortfolioProvider>
    </BrowserRouter>
  );
}

export { App };
export default App;
