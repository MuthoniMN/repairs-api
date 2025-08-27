import { AppDataSource } from "../../data-source.js";
import { Stock } from "../models/stock.model.js";
import type { Seeder } from "./Seeder.js";
import { Product } from "../models/product.model.js";
import { Supplier } from "../models/supplier.model.js";

export class StockSeeder implements Seeder {
    async run(): Promise<void> {
        const stockRepository = AppDataSource.getRepository(Stock);
        const productRepository = AppDataSource.getRepository(Product);
        const supplierRepository = AppDataSource.getRepository(Supplier);

        const products = await productRepository.find();
        const suppliers = await supplierRepository.find();

        const sampleProduct = products[0] as Product;
        const sampleSupplier = suppliers[0] as Supplier;

        const stocks: Partial<Stock>[] = [
            {
                batch_number: "BATCH-001",
                quantity: 50,
                product: sampleProduct,
                supplier: sampleSupplier
            },
            {
                batch_number: "BATCH-002",
                quantity: 100,
                product: sampleProduct,
                supplier: sampleSupplier
            },
            {
                batch_number: "BATCH-003",
                quantity: 30,
                product: sampleProduct,
                supplier: sampleSupplier
            }
        ];

        for (const stockData of stocks) {
            if (stockData.batch_number && stockData.product && stockData.supplier) {
                const existingStock = await stockRepository.findOne({ where: { batch_number: stockData.batch_number } });
                if (!existingStock) {
                    const stock = stockRepository.create(stockData);
                    await stockRepository.save(stock);
                    console.log(`Created stock: ${stock.batch_number}`);
                }
            }
        }
    }
}
