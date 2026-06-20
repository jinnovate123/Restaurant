import { MenuItem } from "../types";

export const menuItems: MenuItem[] = [
  {
    id: "1",
    title: "Kesar Paneer Tikka",
    description: "Clay-oven roasted cottage cheese cubes infused with saffron, curd, and royal spices",
    price: 450.0,
    image: "/images/paneer-tikka.jpg",
    isVeg: true,
    tag: "Signature Special",
  },
  {
    id: "2",
    title: "Royal Saffron Biryani",
    description: "Fragrant basmati rice slow-cooked (dum) with aromatic spices, fresh mint, and saffron strands",
    price: 650.0,
    image: "/images/saffron-biryani.jpg",
    isVeg: true,
    tag: "Royal Heritage",
  },
  {
    id: "3",
    title: "Dal Bukhara & Laccha Naan",
    description: "Creamy slow-cooked black lentils simmered overnight, served with layered, crispy butter naan",
    price: 480.0,
    image: "/images/dal-bukhara.png",
    isVeg: true,
    tag: "Slow-Simmered",
  },
  {
    id: "4",
    title: "Shahi Tukda Saffron",
    description: "Saffron-infused crispy bread pudding topped with rich pistachio rabri and edible gold leaf",
    price: 320.0,
    image: "/images/shahi-tukda.jpg",
    isVeg: true,
    tag: "Chef's Dessert Selection",
  },
];
