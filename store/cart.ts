import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Product } from "../types/Product";

type CartItem = Product & {
  quantity: number;
};

type StockUpdate = {
  id: string;
  stockQuantity: number;
};

type CartStore = {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  decreaseItem: (id: string) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  syncCart: (stockUpdates: StockUpdate[]) => void;
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],

      addItem: (product, quantity = 1) =>
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.id === product.id
          );

          const stockQuantity = product.stockQuantity ?? 0;
          const requestedQuantity = Math.max(1, quantity);

          if (stockQuantity <= 0) {
            return state;
          }

          if (existingItem) {
            const nextQuantity = Math.min(
              existingItem.quantity + requestedQuantity,
              stockQuantity
            );

            return {
              items: state.items.map((item) =>
                item.id === product.id
                  ? { ...item, quantity: nextQuantity }
                  : item
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                ...product,
                quantity: Math.min(requestedQuantity, stockQuantity),
              },
            ],
          };
        }),

      decreaseItem: (id) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.id === id
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      clearCart: () => set({ items: [] }),

      syncCart: (stockUpdates) =>
        set((state) => ({
          items: state.items
            .map((item) => {
              const stockUpdate = stockUpdates.find(
                (update) => update.id === item.id
              );

              if (!stockUpdate) {
                return null;
              }

              if (stockUpdate.stockQuantity <= 0) {
                return null;
              }

              return {
                ...item,
                stockQuantity: stockUpdate.stockQuantity,
                quantity: Math.min(item.quantity, stockUpdate.stockQuantity),
              };
            })
            .filter(Boolean) as CartItem[],
        })),
    }),
    {
      name: "mags-and-slabs-cart",
      storage: createJSONStorage(() => localStorage),
    }
  )
);