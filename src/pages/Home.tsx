import About from "@/components/home/About";
import Hero from "@/components/home/Hero";

type HomeProps = {
  onHeroSlideChange: (index: number) => void;
};

export default function Home({ onHeroSlideChange }: HomeProps) {
  return (
    <main>
      <Hero onSlideChange={onHeroSlideChange} />
      <About />
    </main>
  );
}
