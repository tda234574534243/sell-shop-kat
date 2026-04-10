export interface Product {
  id: string;
  name: string;
  price: number; // in VND
  description: string;
  category: string; // e.g. 'Laptop' | 'Phone' | 'Accessory'
  brand: string;
  image: string; // url
  stock: number;
  specs: {
    cpu: string;
    ram: string;
    gpu?: string;
    screen: string;
  };
  // multiple images (admin can add many); first image used as main when present
  images?: string[];
  // optional computed/display fields
  priceEffective?: number; // price after discount when active
  oldPrice?: number; // original price when showing discounted price
  onSale?: boolean;
  saleEndsAt?: string;
  promoImage?: string;
  // allow extra computed/display properties added at runtime
  [key: string]: any;
}
