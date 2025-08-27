import { AppDataSource } from "../data-source.js";
import { Client, Job, Sale, Payment, Invoice } from "../database/models/index.js";
import { Repository } from "typeorm";

class ClientService {
    private clientRepository: Repository<Client>;
    private jobRepository: Repository<Job>;
    private saleRepository: Repository<Sale>;
    private paymentRepository: Repository<Payment>;
    private invoiceRepository: Repository<Invoice>;

    constructor() {
        this.clientRepository = AppDataSource.getRepository(Client);
        this.jobRepository = AppDataSource.getRepository(Job);
        this.saleRepository = AppDataSource.getRepository(Sale);
        this.paymentRepository = AppDataSource.getRepository(Payment);
        this.invoiceRepository = AppDataSource.getRepository(Invoice);
    }

    async createClient(clientData: Partial<Client>): Promise<Client> {
        let client = await this.clientRepository.findOne({ where: { email: clientData.email as string } });

        if (client) {
            return client;
        }

        client = this.clientRepository.create(clientData);
        return await this.clientRepository.save(client);
    }

    async fetchAllClients(): Promise<Client[]> {
        return await this.clientRepository.find({
            relations: ["added_by", "jobs"]
        });
    }

    async fetchClientById(id: string): Promise<Client | null> {
        return await this.clientRepository.findOne({
            where: { id },
            relations: ["added_by", "jobs", "sales"]
        });
    }

    async fetchClientJobs(id: string): Promise<Job[]> {
        return await this.jobRepository.find({
            where: { client: { id } },
            relations: ["client", "invoices", "products"]
        });
    }

    async fetchClientPurchases(id: string): Promise<Sale[]> {
        return await this.saleRepository.find({
            where: { client: { id } },
            relations: ["client", "product", "invoice"]
        });
    }

    async fetchClientPayments(id: string): Promise<Payment[]> {
        const invoices = await this.invoiceRepository.find({
            where: { job: { client: { id } } },
            relations: ["payments", "job", "job.client"]
        });

        const payments: Payment[] = [];
        invoices.forEach(invoice => {
            if (invoice.payments) {
                payments.push(...invoice.payments);
            }
        });

        return payments;
    }

    async updateClient(id: string, clientData: Partial<Client>): Promise<Client> {
        const client = await this.clientRepository.findOne({ where: { id } });
        if (!client) {
            throw new Error("Client not found");
        }

        Object.assign(client, clientData);
        return await this.clientRepository.save(client);
    }

    async deleteClient(id: string): Promise<boolean> {
        const client = await this.clientRepository.findOne({ where: { id } });
        if (!client) {
            throw new Error("Client not found");
        }

        await this.clientRepository.softDelete(id);
        return true;
    }
}

export default ClientService;
