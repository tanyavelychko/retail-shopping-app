export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // in pence
  stock: number;
  reservedStock: number;
}
