import { useLayoutEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookDetail from "@/pages/BookDetail";
import Books from "@/pages/Books";
import Home from "@/pages/Home";
import AboutPage from "@/pages/AboutPage";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import Blog from "@/pages/Blog";
import BookExcerpt from "@/pages/BookExcerpt";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (pathname === "/" && hash === "#books") return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/get-the-books" element={<Books />} />
        <Route path="/books/:slug/excerpt" element={<BookExcerpt />} />
        <Route path="/books/:slug" element={<BookDetail />} />
        <Route path="/reviews" element={<Navigate to="/blog" replace />} />
        <Route path="/press" element={<Blog />} />
        <Route path="/blog" element={<Navigate to="/press" replace />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}