import { AppDataSource } from "../data-source.js";
import { Product, Stock, Sale, Attachment, Supplier } from "../database/models/index.js";
import { Repository } from "typeorm";

class ProductService {
    private productRepository: Repository<Product>;
    private stockRepository: Repository<Stock>;
    private saleRepository: Repository<Sale>;
    private attachmentRepository: Repository<Attachment>;
    private supplierRepository: Repository<Supplier>;

    constructor() {
        this.productRepository = AppDataSource.getRepository(Product);
        this.stockRepository = AppDataSource.getRepository(Stock);
        this.saleRepository = AppDataSource.getRepository(Sale);
        this.attachmentRepository = AppDataSource.getRepository(Attachment);
        this.supplierRepository = AppDataSource.getRepository(Supplier);
    }

    async createProduct(productData: Partial<Product>): Promise<Product> {
        const product = this.productRepository.create(productData);
        return await this.productRepository.save(product);
    }

    async updateProduct(productData: Partial<Product>): Promise<Product> {
        if (!productData.id) {
            throw new Error("Product ID is required for update");
        }

        const product = await this.productRepository.findOne({ where: { id: productData.id } });
        if (!product) {
            throw new Error("Product not found");
        }

        Object.assign(product, productData);
        return await this.productRepository.save(product);
    }

    async deleteProduct(id: string): Promise<boolean> {
        const product = await this.productRepository.findOne({ where: { id } });
        if (!product) {
            throw new Error("Product not found");
        }

        await this.productRepository.softDelete(id);
        return true;
    }

    async getProduct(id: string): Promise<Product | null> {
        return await this.productRepository.findOne({
            where: { id },
            relations: ["added_by", "attachments", "supplier", "stocks", "sales"]
        });
    }

    async getAllProducts(): Promise<Product[]> {
        return await this.productRepository.find({
            relations: ["added_by", "supplier"]
        });
    }

    async getLowStockProducts(): Promise<Product[]> {
        return await this.productRepository
            .createQueryBuilder("product")
            .where("product.quantity < product.reorderLevel")
            .leftJoinAndSelect("product.supplier", "supplier")
            .getMany();
    }

    async updateStock(productId: string, quantity: number): Promise<Product> {
        const product = await this.productRepository.findOne({ where: { id: productId } });
        if (!product) {
            throw new Error("Product not found");
        }

        product.quantity = quantity;
        return await this.productRepository.save(product);
    }

    async addStock(productId: string, quantity: number): Promise<Product> {
        const product = await this.productRepository.findOne({ where: { id: productId } });
        if (!product) {
            throw new Error("Product not found");
        }

        product.quantity += quantity;
        return await this.productRepository.save(product);
    }

    async removeStock(productId: string, quantity: number): Promise<Product> {
        const product = await this.productRepository.findOne({ where: { id: productId } });
        if (!product) {
            throw new Error("Product not found");
        }

        if (product.quantity < quantity) {
            throw new Error("Insufficient stock");
        }

        product.quantity -= quantity;
        return await this.productRepository.save(product);
    }

    async getProductSales(productId: string): Promise<Sale[]> {
        return await this.saleRepository.find({
            where: { product: { id: productId } },
            relations: ["client", "job", "invoice"]
        });
    }

    async getProductAttachments(productId: string): Promise<Attachment[]> {
        return await this.attachmentRepository.find({
            where: { product: { id: productId } }
        });
    }

    async getProductsBySupplier(supplierId: string): Promise<Product[]> {
        return await this.productRepository.find({
            where: { supplier: { id: supplierId } },
            relations: ["supplier"]
        });
    }

    async getProductsByCategory(category: string): Promise<Product[]> {
        return await this.productRepository.find({
            where: { category },
            relations: ["supplier"]
        });
    }

    async getProductSummary(): Promise<{
        totalProducts: number;
        totalStockValue: number;
        lowStockCount: number;
        byCategory: Record<string, number>;
    }> {
        const products = await this.getAllProducts();

        const byCategory: Record<string, number> = {};
        let totalStockValue = 0;
        let lowStockCount = 0;

        products.forEach(product => {
            totalStockValue += (product.unitPrice || 0) * (product.quantity || 0);

            // Count by category
            byCategory[product.category] = (byCategory[product.category] || 0) + 1;

            // Count low stock items
            if (product.quantity < product.reorderLevel) {
                lowStockCount++;
            }
        });

        return {
            totalProducts: products.length,
            totalStockValue,
            lowStockCount,
            byCategory
        };
    }
}

export default ProductService;
