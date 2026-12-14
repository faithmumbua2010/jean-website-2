export type BookReview = {
  quote: string;
  reader: string;
};

export const bookReviews: Record<string, BookReview[]> = {
  "the-boy-who-refused-to-die": [
    {
      quote:
        "The Boy Who Refused to Die is one of the best memoirs I have ever read and is beyond a doubt the best book I have read this year.",
      reader: "Taryn",
    },
    {
      quote:
        "This book is a raw and honest account of a young man’s desperate struggle to not just better his life but to survive at all. It is a true testament to humanity’s resilience in the face of extreme adversity.",
      reader: "Mark",
    },
    {
      quote:
        "A beautifully powerful story of resilience, hope, pain and everything in between. The immersive writing makes you feel like you are living the story alongside the author - feeling the heartbreak, desperation, pain and love.",
      reader: "Alexia",
    },
  ],
};
