export interface MenuItem {
  id: string;
  title: string;
  description: string;
  price: number;
  image: string;
  isVeg?: boolean;
  tag?: string;
}

export interface Testimonial {
  id: string;
  stars: number;
  text: string;
  avatar: string;
  name: string;
  city: string;
}
