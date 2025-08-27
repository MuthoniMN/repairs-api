import { AppDataSource } from "../data-source.js";
import { Client, Contractor, Invoice, JobCard } from "../database/models/index.js";
import { Repository } from "typeorm";

class JobCardService {
    private jobCardRepository: Repository<JobCard>;

    constructor() {
        this.jobCardRepository = AppDataSource.getRepository(JobCard);
    }

    async createJobCard(cardData: Partial<JobCard>): Promise<JobCard> {
        const card = this.jobCardRepository.create(cardData);
        return await this.jobCardRepository.save(card);
    }

    async getAllJobCards(): Promise<JobCard[]> {
        return await this.jobCardRepository.find({
            relations: ["jobs", "logged_by", "contractor", "invoice", "attachments"]
        });
    }

    async getJobCard(card: Partial<JobCard> | string): Promise<JobCard | null> {
        const id = typeof card === 'string' ? card : card.id;
        if (!id) {
            throw new Error("JobCard ID is required");
        }
        return await this.jobCardRepository.findOne({ where: { id } });
    }

    async getJobCardsByClient(client: Partial<Client> | string): Promise<JobCard[]> {
        const clientId = typeof client === 'string' ? client : client.id;
        if (!clientId) {
            throw new Error("Client ID is required");
        }
        // JobCard doesn't have direct relationship with Client, so we need to find through jobs
        // This would need to be implemented based on your actual data model
        return await this.jobCardRepository.find({
            where: { jobs: { client: { id: clientId } } },
            relations: ["jobs", "jobs.client"]
        });
    }

    async getJobCardsByContractor(cont: Partial<Contractor> | string): Promise<JobCard[]> {
        const contractorId = typeof cont === 'string' ? cont : cont.id;
        if (!contractorId) {
            throw new Error("Contractor ID is required");
        }
        return await this.jobCardRepository.find({
            where: { contractor: { id: contractorId } },
            relations: ["contractor"]
        });
    }

    async getJobCardsByInvoice(inv: Partial<Invoice> | string): Promise<JobCard[]> {
        const invoiceId = typeof inv === 'string' ? inv : inv.id;
        if (!invoiceId) {
            throw new Error("Invoice ID is required");
        }
        // JobCard doesn't have direct relationship with Invoice, so we need to find through jobs
        // This would need to be implemented based on your actual data model
        return await this.jobCardRepository.find({
            where: { jobs: { invoices: { id: invoiceId } } },
            relations: ["jobs", "jobs.invoices"]
        });
    }

    async updateJobCard(id: string, cardData: Partial<JobCard>): Promise<JobCard> {
        const jobCard = await this.jobCardRepository.findOne({ where: { id } });
        if (!jobCard) {
            throw new Error("JobCard not found");
        }

        this.jobCardRepository.merge(jobCard, cardData);
        return await this.jobCardRepository.save(jobCard);
    }

    async deleteJobCard(card: Partial<JobCard> | string): Promise<boolean> {
        const id = typeof card === 'string' ? card : card.id;
        if (!id) {
            throw new Error("JobCard ID is required");
        }
        await this.jobCardRepository.softDelete(id);
        return true;
    }
}

export default JobCardService;
