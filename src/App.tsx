import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookDetail from "@/pages/BookDetail";
import Books from "@/pages/Books";
import Home from "@/pages/Home";
import AboutPage from "@/pages/AboutPage";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import Blog from "@/pages/Blog";
import BookExcerpt from "@/pages/BookExcerpt";

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/get-the-books" element={<Books />} />
        <Route path="/books/:slug/excerpt" element={<BookExcerpt />} />
        <Route path="/books/:slug" element={<BookDetail />} />
        <Route path="/reviews" element={<Navigate to="/blog" replace />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}