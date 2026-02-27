export interface Category {
  id: string;
  name: string;
  image: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 'auto',
    name: 'Авто',
    image: 'https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400',
  },
  {
    id: 'fashion',
    name: 'Мода',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400',
  },
  {
    id: 'interior',
    name: 'Интерьер',
    image: 'https://images.unsplash.com/photo-1600210492493-0946911123ea?w=400',
  },
  {
    id: 'food',
    name: 'Еда',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400',
  },
  {
    id: 'travel',
    name: 'Путешествия',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400',
  },
  {
    id: 'tech',
    name: 'Технологии',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400',
  },
  {
    id: 'sport',
    name: 'Спорт',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400',
  },
  {
    id: 'pets',
    name: 'Питомцы',
    image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=400',
  },
  {
    id: 'other',
    name: 'Разное',
    image: 'https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?w=400',
  },
];
