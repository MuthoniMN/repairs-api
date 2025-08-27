import { AppDataSource } from "../data-source.js";
import { Client, Invoice, Job, JobCard, Product, Sale } from "../database/models/index.js";
import { Repository } from "typeorm";

class JobService {
    private jobRepository: Repository<Job>;
    private jobCardRepository: Repository<JobCard>;
    private invoiceRepository: Repository<Invoice>;
    private productRepository: Repository<Product>;
    private clientRepository: Repository<Client>;
    private saleRepository: Repository<Sale>;

    constructor() {
        this.jobRepository = AppDataSource.getRepository(Job);
        this.jobCardRepository = AppDataSource.getRepository(JobCard);
        this.invoiceRepository = AppDataSource.getRepository(Invoice);
        this.productRepository = AppDataSource.getRepository(Product);
        this.clientRepository = AppDataSource.getRepository(Client);
        this.saleRepository = AppDataSource.getRepository(Sale);
    }

    async createJob(jobData: Partial<Job>): Promise<Job> {
        const job = this.jobRepository.create(jobData);
        return await this.jobRepository.save(job);
    }

    async updateJob(jobData: Partial<Job>): Promise<Job> {
        if (!jobData.id) {
            throw new Error("Job ID is required for update");
        }

        const job = await this.jobRepository.findOne({ where: { id: jobData.id } });
        if (!job) {
            throw new Error("Job not found");
        }

        Object.assign(job, jobData);
        return await this.jobRepository.save(job);
    }

    async deleteJob(jobId: string | Partial<Job>): Promise<boolean> {
        const id = typeof jobId === 'string' ? jobId : jobId.id;
        if (!id) {
            throw new Error("Job ID is required for deletion");
        }

        const job = await this.jobRepository.findOne({ where: { id } });
        if (!job) {
            throw new Error("Job not found");
        }

        await this.jobRepository.softDelete(id);
        return true;
    }

    async getJobCards(jobId: string | Partial<Job>): Promise<JobCard[]> {
        const id = typeof jobId === 'string' ? jobId : jobId.id;
        if (!id) {
            throw new Error("Job ID is required");
        }

        return await this.jobCardRepository.find({
            where: { jobs: { id } },
            relations: ["jobs", "contractor", "attachments"]
        });
    }

    async createJobCard(cardData: Partial<JobCard>): Promise<JobCard> {
        const card = this.jobCardRepository.create(cardData);
        return await this.jobCardRepository.save(card);
    }

    async getInvoices(jobId: string | Partial<Job>): Promise<Invoice[]> {
        const id = typeof jobId === 'string' ? jobId : jobId.id;
        if (!id) {
            throw new Error("Job ID is required");
        }

        return await this.invoiceRepository.find({
            where: { job: { id } },
            relations: ["job", "sales", "payments"]
        });
    }

    async createInvoice(invoiceData: Partial<Invoice>): Promise<Invoice> {
        const invoice = this.invoiceRepository.create(invoiceData);
        return await this.invoiceRepository.save(invoice);
    }

    async getAttachedProducts(jobId: string | Partial<Job>): Promise<Product[]> {
        const id = typeof jobId === 'string' ? jobId : jobId.id;
        if (!id) {
            throw new Error("Job ID is required");
        }

        const sales = await this.saleRepository.find({
            where: { job: { id } },
            relations: ["product"]
        });

        return sales.map(sale => sale.product).filter(Boolean) as Product[];
    }

    async addProduct(productData: Partial<Product>): Promise<Product> {
        const product = this.productRepository.create(productData);
        return await this.productRepository.save(product);
    }

    async getJobByClient(clientId: string | Partial<Client>): Promise<Job[]> {
        const id = typeof clientId === 'string' ? clientId : clientId.id;
        if (!id) {
            throw new Error("Client ID is required");
        }

        return await this.jobRepository.find({
            where: { client: { id } },
            relations: ["client", "invoices", "products"]
        });
    }

    async getAllJobs(): Promise<Job[]> {
        return await this.jobRepository.find({
            relations: ["client", "invoices", "products"]
        });
    }
}

export default JobService;
