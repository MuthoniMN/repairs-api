import { AppDataSource } from "../data-source.js";
import { Sale, Product, Client, Job, Invoice, Attachment } from "../database/models/index.js";
import { Repository } from "typeorm";

class SaleService {
    private saleRepository: Repository<Sale>;
    private productRepository: Repository<Product>;
    private clientRepository: Repository<Client>;
    private jobRepository: Repository<Job>;
    private invoiceRepository: Repository<Invoice>;
    private attachmentRepository: Repository<Attachment>;

    constructor() {
        this.saleRepository = AppDataSource.getRepository(Sale);
        this.productRepository = AppDataSource.getRepository(Product);
        this.clientRepository = AppDataSource.getRepository(Client);
        this.jobRepository = AppDataSource.getRepository(Job);
        this.invoiceRepository = AppDataSource.getRepository(Invoice);
        this.attachmentRepository = AppDataSource.getRepository(Attachment);
    }

    async createSale(saleData: Partial<Sale>): Promise<Sale> {
        const sale = this.saleRepository.create(saleData);
        return await this.saleRepository.save(sale);
    }

    async updateSale(saleData: Partial<Sale>): Promise<Sale> {
        if (!saleData.id) {
            throw new Error("Sale ID is required for update");
        }

        const sale = await this.saleRepository.findOne({ where: { id: saleData.id } });
        if (!sale) {
            throw new Error("Sale not found");
        }

        Object.assign(sale, saleData);
        return await this.saleRepository.save(sale);
    }

    async deleteSale(id: string): Promise<boolean> {
        const sale = await this.saleRepository.findOne({ where: { id } });
        if (!sale) {
            throw new Error("Sale not found");
        }

        await this.saleRepository.softDelete(id);
        return true;
    }

    async getSale(id: string): Promise<Sale | null> {
        return await this.saleRepository.findOne({
            where: { id },
            relations: ["product", "client", "job", "invoice", "logged_by", "attachments"]
        });
    }

    async getAllSales(): Promise<Sale[]> {
        return await this.saleRepository.find({
            relations: ["product", "client", "job", "invoice"]
        });
    }

    async getSalesByProduct(productId: string): Promise<Sale[]> {
        return await this.saleRepository.find({
            where: { product: { id: productId } },
            relations: ["product", "client", "job", "invoice"]
        });
    }

    async getSalesByClient(clientId: string): Promise<Sale[]> {
        return await this.saleRepository.find({
            where: { client: { id: clientId } },
            relations: ["product", "client", "job", "invoice"]
        });
    }

    async getSalesByJob(jobId: string): Promise<Sale[]> {
        return await this.saleRepository.find({
            where: { job: { id: jobId } },
            relations: ["product", "client", "job", "invoice"]
        });
    }

    async getSalesByInvoice(invoiceId: string): Promise<Sale[]> {
        return await this.saleRepository.find({
            where: { invoice: { id: invoiceId } },
            relations: ["product", "client", "job", "invoice"]
        });
    }

    async getTotalSalesValue(): Promise<number> {
        const sales = await this.getAllSales();
        return sales.reduce((total, sale) => total + (sale.price * sale.quantity), 0);
    }

    async getSalesByStatus(status: string): Promise<Sale[]> {
        return await this.saleRepository.find({
            where: { status },
            relations: ["product", "client", "job", "invoice"]
        });
    }

    async updateSaleStatus(saleId: string, status: string): Promise<Sale> {
        const sale = await this.saleRepository.findOne({ where: { id: saleId } });
        if (!sale) {
            throw new Error("Sale not found");
        }

        sale.status = status;
        return await this.saleRepository.save(sale);
    }

    async addAttachmentToSale(saleId: string, attachmentData: Partial<Attachment>): Promise<Sale> {
        const sale = await this.saleRepository.findOne({
            where: { id: saleId },
            relations: ["attachments"]
        });
        if (!sale) {
            throw new Error("Sale not found");
        }

        const attachment = this.attachmentRepository.create({
            ...attachmentData,
            sale
        });

        await this.attachmentRepository.save(attachment);

        if (!sale.attachments) {
            sale.attachments = [];
        }
        sale.attachments.push(attachment);

        return await this.saleRepository.save(sale);
    }

    async getSaleAttachments(saleId: string): Promise<Attachment[]> {
        return await this.attachmentRepository.find({
            where: { sale: { id: saleId } }
        });
    }

    async getSalesSummary(): Promise<{
        totalSales: number;
        totalValue: number;
        byStatus: Record<string, number>;
        byProduct: Record<string, number>;
    }> {
        const sales = await this.getAllSales();

        const byStatus: Record<string, number> = {};
        const byProduct: Record<string, number> = {};

        let totalValue = 0;

        sales.forEach(sale => {
            totalValue += sale.price * sale.quantity;

            // Count by status
            byStatus[sale.status] = (byStatus[sale.status] || 0) + 1;

            // Count by product
            if (sale.product) {
                byProduct[sale.product.title] = (byProduct[sale.product.title] || 0) + 1;
            }
        });

        return {
            totalSales: sales.length,
            totalValue,
            byStatus,
            byProduct
        };
    }
}

export default SaleService;
