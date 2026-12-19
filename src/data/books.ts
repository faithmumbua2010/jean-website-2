export type Book = {
  slug: string;
  title: string;
  subtitle?: string;
  author: string;
  category: string;
  edition: string;
  format: string;
  availability: string;
  price: string;
  publicationInfo: string;
  quote: string;
  description: string;
  synopsis: string[];
  cover: string;
  /**
   * A supplied print-ready wrap, separated into its real back, spine and
   * front panels for the physical Three.js softcover. The values are
   * normalised source-image rectangles rather than guessed texture stretches.
   */
  coverWrap?: {
    source: string;
    front: CoverWrapPanel;
    spine: CoverWrapPanel;
    back: CoverWrapPanel;
  };
  jacketColor: string;
  spineColor: string;
  inkColor: string;
  amazonUrl: string;
  readingPages?: ReadingPage[];
};

export type CoverWrapPanel = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ReadingPage = {
  title?: string;
  eyebrow?: string;
  body: string[];
  quote?: string;
  image?: string;
  backImage?: string;
};

// Public assets need to work both at the site root and in embedded/prebuilt
// previews. Encoding file names also keeps spaces and punctuation from turning
// into failed image requests in the WebGL fallback.
const publicImage = (filename: string) =>
  `${import.meta.env.BASE_URL}images/${encodeURIComponent(filename)}`;

const publicBookPage = (folder: "boy" | "unburied", filename: string) =>
  `${import.meta.env.BASE_URL}images/book-pages/${folder}/${filename}?v=300dpi2`;

export const books: Book[] = [
  {
    slug: "the-boy-who-refused-to-die",
    title: "The Boy Who Refused to Die",
    author: "Jean D'amour M. Ruvahafi",
    category: "Memoir · Survival & belonging",
    edition: "First edition",
    format: "Softcover · 153 pages",
    availability: "Available now",
    price: "Available via Amazon",
    publicationInfo: "Jean D'amour Press · 2026",
    quote:
      "Sometimes, the most extraordinary thing a person can do is refuse to become what their circumstances predicted.",
    description:
      "A boy refuses to let displacement and hardship decide the future he can imagine for himself.",
    synopsis: [
      "Some children grow up wondering what they will become. Others grow up wondering whether the world will ever give them the chance to become anything at all. For Jean D'amour, childhood was not a collection of carefree memories, but a journey through borders, refugee camps, uncertainty, and dreams that often seemed too ambitious for the world he had inherited.",
      "Yet even in places where tomorrow offered no promises, he discovered that poverty could limit opportunities without necessarily limiting imagination. The Boy Who Refused to Die follows a young boy whose greatest rebellion was not against the world, but against the future the world seemed to have chosen for him. Between the hardships of displacement, the unexpected humour of refugee life, and an unwavering pursuit of education, he began writing a different ending to a story that had seemingly been decided long before he was born.",
      "From the refugee camps of East Africa to a university classroom in Canada, this is a journey across more than geographical borders. It is a journey between what life demands of us and what we dare to demand of life. Because sometimes, the most extraordinary thing a person can do is refuse to become what their circumstances predicted.",
    ],
    cover: publicImage(
      "THE BOY WHO REFUSED TO DIE (Full Cover - Version 1).jpg.jpeg",
    ),
    coverWrap: {
      source: publicImage("the-boy-who-refused-full-wrap-1.jpg"),
      // The supplied print PDF is a left-to-right back / spine / front wrap.
      back: { x: 0, y: 0, width: 0.487, height: 1 },
      spine: { x: 0.487, y: 0, width: 0.025, height: 1 },
      front: { x: 0.512, y: 0, width: 0.488, height: 1 },
    },
    jacketColor: "#51483a",
    spineColor: "#51483a",
    inkColor: "#f3ead7",
    amazonUrl: "https://amazon.ca/dp/B0FSZ1KQ1F",
    readingPages: [
      { body: [], image: publicBookPage("boy", "page-001.png") },
      { body: [], image: publicBookPage("boy", "page-002.png") },
      { body: [], image: publicBookPage("boy", "page-003.png") },
      { body: [], image: publicBookPage("boy", "page-004.png") },
      { body: [], image: publicBookPage("boy", "page-005.png") },
      { body: [], image: publicBookPage("boy", "page-006.png") },
      { body: [], image: publicBookPage("boy", "page-007.png") },
      { body: [], image: publicBookPage("boy", "page-008.png") },
    ],
  },
  {
    slug: "the-unburied-dreams-of-belonging",
    title: "The Unburied Dreams of Belonging",
    subtitle: "Where the Earth Refused Our Roots",
    author: "Jean D'amour M. Ruvahafi",
    category: "Literary fiction · Family & home",
    edition: "First edition",
    format: "Softcover · 259 pages",
    availability: "Available now",
    price: "Available via Amazon",
    publicationInfo: "Jean D'amour Press · 2026",
    quote:
      "She spent her life searching for somewhere to belong, never knowing that she had always been home.",
    description:
      "A mother carries five sons through conflict, displacement, and loss, while quietly setting aside dreams of her own in the search for home.",
    synopsis: [
      "History remembers wars by their dates, victories by their leaders, and tragedies by the number of lives they claimed. But who remembers the woman who spent decades trying to rebuild a life that history kept interrupting? She was not asking the world for greatness. She wanted the ordinary things that others rarely think to wish for: a home that would remain standing, a tomorrow that would not demand another departure, and the freedom to raise her children without constantly fearing what might come next.",
      "Yet life had other plans. The Unburied Dreams of Belonging follows the extraordinary life of an ordinary woman whose dreams were repeatedly postponed by conflict, displacement, loss, and the responsibilities of motherhood. Across countries and years of uncertainty, she carried five sons into a future she could neither predict nor promise, often sacrificing pieces of her own life to preserve the possibilities of theirs.",
      "But beneath the story of a mother lies another, quieter story: that of a young woman who once had dreams of her own, before the world began asking her to live almost entirely for others. This book explores the invisible sacrifices behind the lives we celebrate, the complicated meaning of home, and the painful question of what happens to our dreams when we spend a lifetime protecting someone else's.",
      "She spent her life searching for somewhere to belong, never knowing that, to five boys growing up in an uncertain world, she had always been home.",
    ],
    cover: publicImage("The Unburied Dreams of Belonging - IG size.png"),
    coverWrap: {
      source: publicImage("unburied-dreams-full-wrap.jpeg"),
      // This supplied artwork is likewise a complete back / spine / front
      // jacket, so all visible surfaces retain the original design.
      back: { x: 0, y: 0, width: 0.472, height: 1 },
      spine: { x: 0.472, y: 0, width: 0.038, height: 1 },
      front: { x: 0.51, y: 0, width: 0.49, height: 1 },
    },
    jacketColor: "#775036",
    spineColor: "#8d5140",
    inkColor: "#f5e9d8",
    amazonUrl: "https://www.amazon.ca/dp/B0HP738W94",
    readingPages: [
      { body: [], image: publicBookPage("unburied", "page-001.png") },
      { body: [], image: publicBookPage("unburied", "page-002.png") },
      { body: [], image: publicBookPage("unburied", "page-003.png") },
      { body: [], image: publicBookPage("unburied", "page-004.png") },
      { body: [], image: publicBookPage("unburied", "page-005.png") },
      { body: [], image: publicBookPage("unburied", "page-006.png") },
      { body: [], image: publicBookPage("unburied", "page-007.png") },
      { body: [], image: publicBookPage("unburied", "page-008.png") },
    ],
  },
];

export function getBook(slug: string | undefined) {
  return books.find((book) => book.slug === slug);
}
