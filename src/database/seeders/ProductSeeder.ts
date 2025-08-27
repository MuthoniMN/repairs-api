import { AppDataSource } from "../../data-source.js";
import { Product } from "../models/product.model.js";
import type { Seeder } from "./Seeder.js";

export class ProductSeeder implements Seeder {
    async run(): Promise<void> {
        const productRepository = AppDataSource.getRepository(Product);

        const products: Partial<Product>[] = [
            {
                title: "Screen Replacement",
                description: "High-quality screen replacement for smartphones.",
                slug: "screen-replacement",
                brand: "TechParts",
                sku: "SCRN-001",
                unitPrice: 150.00,
                quantity: 50,
                sellingPrice: 199.99,
                profit: 49.99,
                category: "Phone Parts",
                reorderLevel: 10,
                reorderQuantity: 25
            },
            {
                title: "Battery Replacement",
                description: "Long-lasting battery replacement for various models.",
                slug: "battery-replacement",
                brand: "PowerCell",
                sku: "BATT-001",
                unitPrice: 50.00,
                quantity: 100,
                sellingPrice: 79.99,
                profit: 29.99,
                category: "Phone Parts",
                reorderLevel: 20,
                reorderQuantity: 50
            },
            {
                title: "Charging Port Repair",
                description: "Repair service for faulty charging ports.",
                slug: "charging-port-repair",
                brand: "TechFix",
                sku: "CHRG-001",
                unitPrice: 30.00,
                quantity: 30,
                sellingPrice: 49.99,
                profit: 19.99,
                category: "Repair Service",
                reorderLevel: 5,
                reorderQuantity: 15
            }
        ];

        for (const productData of products) {
            if (productData.title) {
                const existingProduct = await productRepository.findOne({ where: { title: productData.title } });
                if (!existingProduct) {
                    const product = productRepository.create(productData);
                    await productRepository.save(product);
                    console.log(`Created product: ${product.title}`);
                }
            }
        }
    }
}
