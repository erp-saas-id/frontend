import { WarehouseStocksTable } from '@/features/warehouses/components/warehouse-stocks-table';

export default async function WarehouseStocksPage({
  params,
}: {
  params: Promise<{ warehouseId: string }>;
}) {
  const { warehouseId } = await params;
  return <WarehouseStocksTable warehouseId={warehouseId} />;
}
