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
}
