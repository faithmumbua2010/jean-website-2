import { useLayoutEffect } from "react";
import { useLocation } from "react-router";
import About from "@/components/home/About";
import Books from "@/components/home/Books";
import Hero from "@/components/home/Hero";
import ReaderReviews from "@/components/home/ReaderReviews";

export default function Home() {
  const { hash } = useLocation();

  useLayoutEffect(() => {
    if (hash === "#books") {
      document.getElementById("books")?.scrollIntoView();
    }
  }, [hash]);

  return (
    <main>
      <Hero />
      <Books />
      <About />
      <ReaderReviews />
    </main>
  );
}
