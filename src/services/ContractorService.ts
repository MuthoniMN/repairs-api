import { AppDataSource } from "../data-source.js";
import { Contractor, JobCard, Payment, Client } from "../database/models/index.js";
import { Repository } from "typeorm";
import ExpenseService from "./ExpenseService.js";

class ContractorService {
    private contractorRepository: Repository<Contractor>;
    private jobCardRepository: Repository<JobCard>;
    private paymentRepository: Repository<Payment>;
    private clientRepository: Repository<Client>;

    constructor() {
        this.contractorRepository = AppDataSource.getRepository(Contractor);
        this.jobCardRepository = AppDataSource.getRepository(JobCard);
        this.paymentRepository = AppDataSource.getRepository(Payment);
        this.clientRepository = AppDataSource.getRepository(Client);
    }

    async createContractor(contractorData: Partial<Contractor>): Promise<Contractor> {
        const contractor = this.contractorRepository.create(contractorData);
        return await this.contractorRepository.save(contractor);
    }

    async updateContractor(contractorData: Partial<Contractor>): Promise<Contractor> {
        if (!contractorData.id) {
            throw new Error("Contractor ID is required for update");
        }

        const contractor = await this.contractorRepository.findOne({ where: { id: contractorData.id } });
        if (!contractor) {
            throw new Error("Contractor not found");
        }

        Object.assign(contractor, contractorData);
        return await this.contractorRepository.save(contractor);
    }

    async fetchContractor(contractor: Partial<Contractor> | string): Promise<Contractor | null> {
        const id = typeof contractor === 'string' ? contractor : contractor.id;
        if (!id) {
            throw new Error("Contractor ID is required");
        }
        return await this.contractorRepository.findOne({
            where: { id },
            relations: ["added_by", "cards"]
        });
    }

    async deleteContractor(id: string): Promise<boolean> {
        const contractor = await this.contractorRepository.findOne({ where: { id } });
        if (!contractor) {
            throw new Error("Contractor not found");
        }

        await this.contractorRepository.softDelete(id);
        return true;
    }

    async fetchContractorPayments(contractorId: string): Promise<Payment[]> {
        const expenseService = new ExpenseService();
        return await expenseService.getExpensesByContractor(contractorId);
    }

    async fetchContractorJobCards(contractorId: string): Promise<JobCard[]> {
        return await this.jobCardRepository.find({
            where: { contractor: { id: contractorId } },
            relations: ["contractor", "jobs", "attachments"]
        });
    }

    async fetchContractorClients(contractorId: string): Promise<Client[]> {
        const jobCards = await this.jobCardRepository.find({
            where: { contractor: { id: contractorId } },
            relations: ["jobs", "jobs.client"]
        });

        const clientIds = new Set();
        const uniqueClients: Client[] = [];

        jobCards.forEach(jobCard => {
            if (jobCard.jobs && jobCard.jobs.client && !clientIds.has(jobCard.jobs.client.id)) {
                clientIds.add(jobCard.jobs.client.id);
                uniqueClients.push(jobCard.jobs.client);
            }
        });

        return uniqueClients;
    }

    async addPaymentToContractor(contractorId: string, paymentData: {
        amount: number;
        method: "cash" | "mpesa" | "bank-transfer";
        ref: string;
    }): Promise<any> {
        const contractor = await this.fetchContractor(contractorId);
        if (!contractor) {
            throw new Error("Contractor not found");
        }

        // Create expense record for contractor payment
        const expenseService = new ExpenseService();
        const expense = await expenseService.createExpense({
            ...paymentData,
            contractor: contractor
        });

        // Update contractor's last paid date
        contractor.last_paid_on = new Date();
        await this.contractorRepository.save(contractor);

        return expense;
    }

    async getContractorPaymentHistory(contractorId: string): Promise<any[]> {
        const expenseService = new ExpenseService();
        return await expenseService.getExpensesByContractor(contractorId);
    }

    async getContractorTotalEarnings(contractorId: string): Promise<number> {
        const payments = await this.getContractorPaymentHistory(contractorId);
        return payments.reduce((total, payment) => total + payment.amount, 0);
    }

    async getContractorOutstandingBalance(contractorId: string): Promise<number> {
        const contractor = await this.fetchContractor(contractorId);
        if (!contractor) {
            throw new Error("Contractor not found");
        }

        // Calculate outstanding balance based on job cards assigned to contractor
        const jobCards = await this.fetchContractorJobCards(contractorId);
        const totalEarnings = jobCards.reduce((total, card) => total + (card.price || 0), 0);
        const totalPaid = await this.getContractorTotalEarnings(contractorId);

        return totalEarnings - totalPaid;
    }

    async getAllContractors(): Promise<Contractor[]> {
        return await this.contractorRepository.find({
            relations: ["added_by"]
        });
    }
}

export default ContractorService;
