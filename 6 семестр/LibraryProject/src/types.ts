export interface Book {
  id: string;
  title: string;
  author: string;
  cover: string;
  rating: number;
  genres: string[];
  description: string;
  reviews?: Review[];
}

export interface Review {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Genre {
  id: string;
  name: string;
  icon: string;
}
