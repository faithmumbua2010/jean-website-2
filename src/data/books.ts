export type Book = {
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  synopsis: string[];
  cover: string;
  amazonUrl: string;
};

export const books: Book[] = [
  {
    slug: "the-boy-who-refused-to-die",
    title: "The Boy Who Refused to Die",
    description:
      "A boy refuses to let displacement and hardship decide the future he can imagine for himself.",
    synopsis: [
      "Some children grow up wondering what they will become. Others grow up wondering whether the world will ever give them the chance to become anything at all. For Jean D'amour, childhood was not a collection of carefree memories, but a journey through borders, refugee camps, uncertainty, and dreams that often seemed too ambitious for the world he had inherited.",
      "Yet even in places where tomorrow offered no promises, he discovered that poverty could limit opportunities without necessarily limiting imagination. The Boy Who Refused to Die follows a young boy whose greatest rebellion was not against the world, but against the future the world seemed to have chosen for him. Between the hardships of displacement, the unexpected humour of refugee life, and an unwavering pursuit of education, he began writing a different ending to a story that had seemingly been decided long before he was born.",
      "From the refugee camps of East Africa to a university classroom in Canada, this is a journey across more than geographical borders. It is a journey between what life demands of us and what we dare to demand of life. Because sometimes, the most extraordinary thing a person can do is refuse to become what their circumstances predicted.",
    ],
    cover: "/images/THE BOY WHO REFUSED TO DIE (Full Cover - Version 1).jpg.jpeg",
    amazonUrl: "https://amazon.ca/dp/B0FSZ1KQ1F",
  },
  {
    slug: "the-unburied-dreams-of-belonging",
    title: "The Unburied Dreams of Belonging",
    subtitle: "Where the Earth Refused Our Roots",
    description:
      "A mother carries five sons through conflict, displacement, and loss, while quietly setting aside dreams of her own in the search for home.",
    synopsis: [
      "History remembers wars by their dates, victories by their leaders, and tragedies by the number of lives they claimed. But who remembers the woman who spent decades trying to rebuild a life that history kept interrupting? She was not asking the world for greatness. She wanted the ordinary things that others rarely think to wish for: a home that would remain standing, a tomorrow that would not demand another departure, and the freedom to raise her children without constantly fearing what might come next.",
      "Yet life had other plans. The Unburied Dreams of Belonging follows the extraordinary life of an ordinary woman whose dreams were repeatedly postponed by conflict, displacement, loss, and the responsibilities of motherhood. Across countries and years of uncertainty, she carried five sons into a future she could neither predict nor promise, often sacrificing pieces of her own life to preserve the possibilities of theirs.",
      "But beneath the story of a mother lies another, quieter story: that of a young woman who once had dreams of her own, before the world began asking her to live almost entirely for others. This book explores the invisible sacrifices behind the lives we celebrate, the complicated meaning of home, and the painful question of what happens to our dreams when we spend a lifetime protecting someone else's.",
      "She spent her life searching for somewhere to belong, never knowing that, to five boys growing up in an uncertain world, she had always been home.",
    ],
    cover: "/images/The Unburied Dreams of Belonging - IG size.png",
    amazonUrl: "https://www.amazon.ca/dp/B0HP738W94",
  },
];

export function getBook(slug: string | undefined) {
  return books.find((book) => book.slug === slug);
}
