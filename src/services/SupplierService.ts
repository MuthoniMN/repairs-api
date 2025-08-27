import { AppDataSource } from "../data-source.js";
import { Supplier, Product, Stock, Expense } from "../database/models/index.js";
import { Repository } from "typeorm";

class SupplierService {
    private supplierRepository: Repository<Supplier>;
    private productRepository: Repository<Product>;
    private stockRepository: Repository<Stock>;
    private expenseRepository: Repository<Expense>;

    constructor() {
        this.supplierRepository = AppDataSource.getRepository(Supplier);
        this.productRepository = AppDataSource.getRepository(Product);
        this.stockRepository = AppDataSource.getRepository(Stock);
        this.expenseRepository = AppDataSource.getRepository(Expense);
    }

    async createSupplier(supplierData: Partial<Supplier>): Promise<Supplier> {
        const supplier = this.supplierRepository.create(supplierData);
        return await this.supplierRepository.save(supplier);
    }

    async updateSupplier(supplierData: Partial<Supplier>): Promise<Supplier> {
        if (!supplierData.id) {
            throw new Error("Supplier ID is required for update");
        }

        const supplier = await this.supplierRepository.findOne({ where: { id: supplierData.id } });
        if (!supplier) {
            throw new Error("Supplier not found");
        }

        Object.assign(supplier, supplierData);
        return await this.supplierRepository.save(supplier);
    }

    async deleteSupplier(id: string): Promise<boolean> {
        const supplier = await this.supplierRepository.findOne({ where: { id } });
        if (!supplier) {
            throw new Error("Supplier not found");
        }

        await this.supplierRepository.softDelete(id);
        return true;
    }

    async getSupplier(id: string): Promise<Supplier | null> {
        return await this.supplierRepository.findOne({
            where: { id },
            relations: ["added_by", "products", "stocks", "payments"]
        });
    }

    async getAllSuppliers(): Promise<Supplier[]> {
        return await this.supplierRepository.find({
            relations: ["added_by"]
        });
    }

    async getSupplierProducts(supplierId: string): Promise<Product[]> {
        return await this.productRepository.find({
            where: { supplier: { id: supplierId } },
            relations: ["supplier"]
        });
    }

    async getSupplierStocks(supplierId: string): Promise<Stock[]> {
        return await this.stockRepository.find({
            where: { supplier: { id: supplierId } },
            relations: ["supplier", "products"]
        });
    }

    async getSupplierPayments(supplierId: string): Promise<Expense[]> {
        return await this.expenseRepository.find({
            where: { supplier: { id: supplierId } },
            relations: ["supplier"]
        });
    }

    async getTotalSupplierPayments(supplierId: string): Promise<number> {
        const payments = await this.getSupplierPayments(supplierId);
        return payments.reduce((total, payment) => total + payment.amount, 0);
    }

    async getSupplierPerformance(supplierId: string): Promise<{
        totalProducts: number;
        totalStocks: number;
        totalPayments: number;
        averageLeadTime: number;
    }> {
        const supplier = await this.getSupplier(supplierId);
        if (!supplier) {
            throw new Error("Supplier not found");
        }

        const products = await this.getSupplierProducts(supplierId);
        const stocks = await this.getSupplierStocks(supplierId);
        const totalPayments = await this.getTotalSupplierPayments(supplierId);

        return {
            totalProducts: products.length,
            totalStocks: stocks.length,
            totalPayments,
            averageLeadTime: supplier.leadTime || 0
        };
    }

    async addProductToSupplier(supplierId: string, productId: string): Promise<Supplier> {
        const supplier = await this.supplierRepository.findOne({
            where: { id: supplierId },
            relations: ["products"]
        });
        if (!supplier) {
            throw new Error("Supplier not found");
        }

        const product = await this.productRepository.findOne({ where: { id: productId } });
        if (!product) {
            throw new Error("Product not found");
        }

        if (!supplier.products) {
            supplier.products = [];
        }

        // Check if product already exists with supplier
        const existingProduct = supplier.products.find(p => p.id === productId);
        if (!existingProduct) {
            supplier.products.push(product);
        }

        return await this.supplierRepository.save(supplier);
    }

    async removeProductFromSupplier(supplierId: string, productId: string): Promise<Supplier> {
        const supplier = await this.supplierRepository.findOne({
            where: { id: supplierId },
            relations: ["products"]
        });
        if (!supplier) {
            throw new Error("Supplier not found");
        }

        if (supplier.products) {
            supplier.products = supplier.products.filter(p => p.id !== productId);
        }

        return await this.supplierRepository.save(supplier);
    }
}

export default SupplierService;
