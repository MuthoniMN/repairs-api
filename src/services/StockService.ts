import { AppDataSource } from "../data-source.js";
import { Stock, Product, Supplier } from "../database/models/index.js";
import { Repository } from "typeorm";

class StockService {
    private stockRepository: Repository<Stock>;
    private productRepository: Repository<Product>;
    private supplierRepository: Repository<Supplier>;

    constructor() {
        this.stockRepository = AppDataSource.getRepository(Stock);
        this.productRepository = AppDataSource.getRepository(Product);
        this.supplierRepository = AppDataSource.getRepository(Supplier);
    }

    async createStock(stockData: Partial<Stock>): Promise<Stock | undefined> {
        const updateProduct = await this.productRepository.findOne({ where: { id: stockData?.product?.id as string } });
        if (updateProduct) {
            const stock = this.stockRepository.create(stockData);
            updateProduct.quantity += stockData?.quantity as number;

            this.productRepository.save(updateProduct);

            return await this.stockRepository.save(stock);
        }
        return;
    }

    async updateStock(stockData: Partial<Stock>): Promise<Stock> {
        if (!stockData.id) {
            throw new Error("Stock ID is required for update");
        }

        const stock = await this.stockRepository.findOne({ where: { id: stockData.id } });
        if (!stock) {
            throw new Error("Stock not found");
        }

        Object.assign(stock, stockData);
        return await this.stockRepository.save(stock);
    }

    async deleteStock(id: string): Promise<boolean> {
        const stock = await this.stockRepository.findOne({ where: { id } });
        if (!stock) {
            throw new Error("Stock not found");
        }

        await this.stockRepository.softDelete(id);
        return true;
    }

    async getStock(id: string): Promise<Stock | null> {
        return await this.stockRepository.findOne({
            where: { id },
            relations: ["supplier", "products", "logged_by"]
        });
    }

    async getAllStocks(): Promise<Stock[]> {
        return await this.stockRepository.find({
            relations: ["supplier", "product"]
        });
    }

    async getStocksBySupplier(supplierId: string): Promise<Stock[]> {
        return await this.stockRepository.find({
            where: { supplier: { id: supplierId } },
            relations: ["supplier", "products", "logged_by"]
        });
    }

    async getStocksByProduct(productId: string): Promise<Stock[]> {
        return await this.stockRepository.find({
            where: { product: { id: productId } },
            relations: ["supplier", "products", "logged_by"]
        });
    }

    async addProductToStock(stockId: string, productId: string): Promise<Stock> {
        const stock = await this.stockRepository.findOne({
            where: { id: stockId },
            relations: ["products"]
        });
        if (!stock) {
            throw new Error("Stock not found");
        }

        const product = await this.productRepository.findOne({ where: { id: productId } });
        if (!product) {
            throw new Error("Product not found");
        }

        if (!stock.product) {
            throw new Error('Stock is already assigned to a product')
        }

        return await this.stockRepository.save(stock);
    }

    async removeProductFromStock(stockId: string, productId: string): Promise<Stock> {
        const stock = await this.stockRepository.findOne({
            where: { id: stockId },
            relations: ["products"]
        });
        if (!stock) {
            throw new Error("Stock not found");
        }

        if (stock.product) {
            stock.product = null;
        }

        return await this.stockRepository.save(stock);
    }

    async getLowStockItems(): Promise<Stock[]> {
        return await this.stockRepository
            .createQueryBuilder("stock")
            .leftJoinAndSelect("stock.products", "product")
            .where("product.quantity < product.reorderLevel")
            .getMany();
    }

    async getStockValue(): Promise<number> {
        const stocks = await this.stockRepository.find({
            relations: ["products"]
        });

        let totalValue = 0;
        stocks.forEach(stock => {
            if (stock.product) {
                totalValue += stock.product.quantity * stock.product.unitPrice;
            }
        });

        return totalValue;
    }
}

export default StockService;
