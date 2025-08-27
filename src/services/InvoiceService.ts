import { AppDataSource } from "../data-source.js";
import { Invoice, Sale, Job, JobCard, User, Payment } from "../database/models/index.js";
import { Repository } from "typeorm";

enum InvoiceStatus {
    "PENDING" = 'pending',
    "PARTIAL_PAYMENT" = 'partially-paid',
    "SETTLED" = 'settled'
}

class InvoiceService {
    private invoiceRepository: Repository<Invoice>;
    private saleRepository: Repository<Sale>;
    private jobRepository: Repository<Job>;
    private jobCardRepository: Repository<JobCard>;
    private userRepository: Repository<User>;
    private paymentRepository: Repository<Payment>;

    constructor() {
        this.invoiceRepository = AppDataSource.getRepository(Invoice);
        this.saleRepository = AppDataSource.getRepository(Sale);
        this.jobRepository = AppDataSource.getRepository(Job);
        this.jobCardRepository = AppDataSource.getRepository(JobCard);
        this.userRepository = AppDataSource.getRepository(User);
        this.paymentRepository = AppDataSource.getRepository(Payment);
    }

    async createInvoice(invoiceData: Partial<Invoice>): Promise<Invoice> {
        const invoice = this.invoiceRepository.create(invoiceData);
        return await this.invoiceRepository.save(invoice);
    }

    async updateInvoice(invoiceData: Partial<Invoice>): Promise<Invoice> {
        if (!invoiceData.id) {
            throw new Error("Invoice ID is required for update");
        }

        const invoice = await this.invoiceRepository.findOne({ where: { id: invoiceData.id } });
        if (!invoice) {
            throw new Error("Invoice not found");
        }

        Object.assign(invoice, invoiceData);
        return await this.invoiceRepository.save(invoice);
    }

    async deleteInvoice(id: string): Promise<boolean> {
        const invoice = await this.invoiceRepository.findOne({ where: { id } });
        if (!invoice) {
            throw new Error("Invoice not found");
        }

        await this.invoiceRepository.softDelete(id);
        return true;
    }

    async getInvoice(id: string): Promise<Invoice | null> {
        return await this.invoiceRepository.findOne({
            where: { id },
            relations: ["job", "sales", "card", "generated_by", "payments", "cards"]
        });
    }

    async getAllInvoices(): Promise<Invoice[]> {
        return await this.invoiceRepository.find({
            relations: ["job", "sales", "generated_by", "cards"]
        });
    }

    async getInvoicesByJob(jobId: string): Promise<Invoice[]> {
        return await this.invoiceRepository.find({
            where: { job: { id: jobId } },
            relations: ["job", "sales", "generated_by", "cards"]
        });
    }

    async getInvoicesByStatus(status: InvoiceStatus): Promise<Invoice[]> {
        return await this.invoiceRepository.find({
            where: { status: status },
            relations: ["job", "sales", "generated_by", "cards"]
        });
    }

    async getInvoicePayments(invoiceId: string): Promise<Payment[]> {
        return await this.paymentRepository.find({
            where: { invoice: { id: invoiceId } },
            relations: ["invoice"]
        });
    }

    async getTotalInvoiceAmount(invoiceId: string): Promise<number> {
        const invoice = await this.getInvoice(invoiceId);
        if (!invoice) {
            throw new Error("Invoice not found");
        }

        return invoice.total || 0;
    }

    async getPaidAmount(invoiceId: string): Promise<number> {
        const payments = await this.getInvoicePayments(invoiceId);
        return payments.reduce((total, payment) => total + payment.amount, 0);
    }

    async getOutstandingAmount(invoiceId: string): Promise<number> {
        const totalAmount = await this.getTotalInvoiceAmount(invoiceId);
        const paidAmount = await this.getPaidAmount(invoiceId);
        return totalAmount - paidAmount;
    }

    async updateInvoiceStatus(invoiceId: string, status: InvoiceStatus): Promise<Invoice> {
        const invoice = await this.invoiceRepository.findOne({ where: { id: invoiceId } });
        if (!invoice) {
            throw new Error("Invoice not found");
        }

        invoice.status = status;
        return await this.invoiceRepository.save(invoice);
    }

    async addPaymentToInvoice(invoiceId: string, paymentData: Partial<Payment>): Promise<Invoice> {
        const invoice = await this.invoiceRepository.findOne({
            where: { id: invoiceId },
            relations: ["payments"]
        });
        if (!invoice) {
            throw new Error("Invoice not found");
        }

        const payment = this.paymentRepository.create({
            ...paymentData,
            invoice
        });

        await this.paymentRepository.save(payment);

        if (!invoice.payments) {
            invoice.payments = [];
        }
        invoice.payments.push(payment);

        // Update last paid date
        invoice.last_paid_on = new Date();

        return await this.invoiceRepository.save(invoice);
    }

    async getInvoiceSummary(): Promise<{
        totalInvoices: number;
        totalAmount: number;
        paidAmount: number;
        outstandingAmount: number;
        byStatus: Record<string, number>;
    }> {
        const invoices = await this.getAllInvoices();

        const byStatus: Record<string, number> = {};
        let totalAmount = 0;
        let paidAmount = 0;
        let outstandingAmount = 0;

        for (const invoice of invoices) {
            totalAmount += invoice.total || 0;
            const invoicePaid = await this.getPaidAmount(invoice.id);
            paidAmount += invoicePaid;
            outstandingAmount += (invoice.total || 0) - invoicePaid;

            // Count by status
            byStatus[invoice.status] = (byStatus[invoice.status] || 0) + 1;
        }

        return {
            totalInvoices: invoices.length,
            totalAmount,
            paidAmount,
            outstandingAmount,
            byStatus
        };
    }

    async getOverdueInvoices(): Promise<Invoice[]> {
        const today = new Date();
        return await this.invoiceRepository
            .createQueryBuilder("invoice")
            .where("invoice.status = :status", { status: InvoiceStatus.PENDING })
            .andWhere("invoice.issued_on < :today", { today: today.toISOString().split('T')[0] })
            .leftJoinAndSelect("invoice.job", "job")
            .leftJoinAndSelect("invoice.sales", "sales")
            .leftJoinAndSelect("invoice.generated_by", "generated_by")
            .getMany();
    }
}

export default InvoiceService;
