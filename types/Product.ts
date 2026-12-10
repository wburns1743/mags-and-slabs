export type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
  condition: string;
  imageUrl: string;
  imageUrls?: string[];
  stockQuantity: number;
};