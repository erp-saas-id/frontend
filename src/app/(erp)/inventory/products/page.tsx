import { ProductsTable } from '@/features/products/components/products-table';

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Katalog Produk (SKU)
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Kelola data barang, harga beli, harga jual, dan batas pengingat stok minimum.
        </p>
      </div>
      <ProductsTable />
    </div>
  );
}
