export type Book = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  synopsis: string;
  cover?: string;
  amazonUrl: string;
};

export const books: Book[] = [
  {
    slug: "sunset-road",
    title: "Sunset Road",
    subtitle: "The Boy Who Refused to Die",
    description: "A powerful story of courage, survival, and the strength to begin again.",
    synopsis:
      "On a road where every choice carries a cost, a young boy refuses to surrender to the circumstances meant to define him. Sunset Road is a moving story of resilience, hope, and the quiet determination it takes to keep going.",
    cover: "/images/Sunset Road_ The Boy Who Refused to Die.png",
    amazonUrl: "https://www.amazon.com/",
  },
  {
    slug: "book-two",
    title: "Book Two",
    subtitle: "A new story is on its way",
    description: "A forthcoming novel from Jean D'amour. More details will be shared soon.",
    synopsis:
      "This space is ready for the next book's story. Add its synopsis, cover art, and Amazon link when the book is ready to share with readers.",
    amazonUrl: "https://www.amazon.com/",
  },
];

export function getBook(slug: string | undefined) {
  return books.find((book) => book.slug === slug);
}
