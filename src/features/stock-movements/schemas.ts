import { z } from 'zod';

export const createStockMovementSchema = z
  .object({
    movementType: z.enum(['in', 'out', 'transfer', 'adjust']),
    productId: z.string().uuid('Pilih produk terlebih dahulu.'),
    sourceWarehouseId: z.string().optional(),
    targetWarehouseId: z.string().optional(),
    quantityDelta: z
      .number({ message: 'Kuantitas wajib berupa angka.' })
      .int('Kuantitas harus bilangan bulat.'),
    notes: z.string().trim().max(500, 'Catatan maksimal 500 karakter.'),
  })
  .superRefine((val, ctx) => {
    const hasSource = Boolean(val.sourceWarehouseId && val.sourceWarehouseId.trim() !== '');
    const hasTarget = Boolean(val.targetWarehouseId && val.targetWarehouseId.trim() !== '');

    if (val.movementType === 'in') {
      if (!hasTarget) {
        ctx.addIssue({
          code: 'custom',
          path: ['targetWarehouseId'],
          message: 'Gudang tujuan wajib dipilih untuk stok masuk.',
        });
      }
      if (val.quantityDelta <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['quantityDelta'],
          message: 'Jumlah stok masuk harus lebih besar dari 0.',
        });
      }
    }

    if (val.movementType === 'out') {
      if (!hasSource) {
        ctx.addIssue({
          code: 'custom',
          path: ['sourceWarehouseId'],
          message: 'Gudang asal wajib dipilih untuk stok keluar.',
        });
      }
      if (val.quantityDelta <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['quantityDelta'],
          message: 'Jumlah stok keluar harus lebih besar dari 0.',
        });
      }
    }

    if (val.movementType === 'transfer') {
      if (!hasSource) {
        ctx.addIssue({
          code: 'custom',
          path: ['sourceWarehouseId'],
          message: 'Gudang asal wajib dipilih.',
        });
      }
      if (!hasTarget) {
        ctx.addIssue({
          code: 'custom',
          path: ['targetWarehouseId'],
          message: 'Gudang tujuan wajib dipilih.',
        });
      }
      if (hasSource && hasTarget && val.sourceWarehouseId === val.targetWarehouseId) {
        ctx.addIssue({
          code: 'custom',
          path: ['targetWarehouseId'],
          message: 'Gudang tujuan tidak boleh sama dengan gudang asal.',
        });
      }
      if (val.quantityDelta <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['quantityDelta'],
          message: 'Jumlah transfer harus lebih besar dari 0.',
        });
      }
    }

    if (val.movementType === 'adjust') {
      if (!hasTarget) {
        ctx.addIssue({
          code: 'custom',
          path: ['targetWarehouseId'],
          message: 'Gudang tujuan penyesuaian wajib dipilih.',
        });
      }
      if (val.quantityDelta === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['quantityDelta'],
          message: 'Selisih penyesuaian stok tidak boleh bernilai 0.',
        });
      }
    }
  });

export type CreateStockMovementValues = z.infer<typeof createStockMovementSchema>;
