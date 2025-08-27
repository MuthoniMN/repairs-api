import { AppDataSource } from "../data-source.js";
import { Payment, Invoice } from "../database/models/index.js";
import { Repository } from "typeorm";

class PaymentService {
    private paymentRepository: Repository<Payment>;
    private invoiceRepository: Repository<Invoice>;

    constructor() {
        this.paymentRepository = AppDataSource.getRepository(Payment);
        this.invoiceRepository = AppDataSource.getRepository(Invoice);
    }

    async createPayment(paymentData: Partial<Payment>): Promise<Payment> {
        const payment = this.paymentRepository.create(paymentData);
        return await this.paymentRepository.save(payment);
    }

    async updatePayment(paymentData: Partial<Payment>): Promise<Payment> {
        if (!paymentData.id) {
            throw new Error("Payment ID is required for update");
        }

        const payment = await this.paymentRepository.findOne({ where: { id: paymentData.id } });
        if (!payment) {
            throw new Error("Payment not found");
        }

        Object.assign(payment, paymentData);
        return await this.paymentRepository.save(payment);
    }

    async deletePayment(id: string): Promise<boolean> {
        const payment = await this.paymentRepository.findOne({ where: { id } });
        if (!payment) {
            throw new Error("Payment not found");
        }

        await this.paymentRepository.softDelete(id);
        return true;
    }

    async getPayment(id: string): Promise<Payment | null> {
        return await this.paymentRepository.findOne({
            where: { id },
            relations: ["invoice"]
        });
    }

    async getAllPayments(): Promise<Payment[]> {
        return await this.paymentRepository.find({
            relations: ["invoice"]
        });
    }

    async getPaymentsByInvoice(invoiceId: string): Promise<Payment[]> {
        return await this.paymentRepository.find({
            where: { invoice: { id: invoiceId } },
            relations: ["invoice"]
        });
    }

    async getTotalPayments(): Promise<number> {
        const payments = await this.getAllPayments();
        return payments.reduce((total, payment) => total + payment.amount, 0);
    }

    async getTotalPaymentsByInvoice(invoiceId: string): Promise<number> {
        const payments = await this.getPaymentsByInvoice(invoiceId);
        return payments.reduce((total, payment) => total + payment.amount, 0);
    }

    async getPaymentSummary(): Promise<{
        totalPayments: number;
        totalAmount: number;
        byMethod: Record<string, number>;
    }> {
        const payments = await this.getAllPayments();

        const byMethod: Record<string, number> = {};
        let totalAmount = 0;

        payments.forEach(payment => {
            totalAmount += Number(payment.amount);

            // Count by payment method
            byMethod[payment.method] = (byMethod[payment.method] || 0) + 1;
        });

        return {
            totalPayments: payments.length,
            totalAmount,
            byMethod
        };
    }

    async getRecentPayments(limit: number = 10): Promise<Payment[]> {
        return await this.paymentRepository.find({
            relations: ["invoice", "invoice.job.client"],
            order: { created_at: "DESC" },
            take: limit
        });
    }

    async getPaymentsByDateRange(startDate: Date, endDate: Date): Promise<Payment[]> {
        return await this.paymentRepository
            .createQueryBuilder("payment")
            .where("payment.created_at BETWEEN :startDate AND :endDate", { startDate, endDate })
            .leftJoinAndSelect("payment.invoice", "invoice")
            .getMany();
    }

    async getPaymentStats(): Promise<{
        dailyTotal: number;
        weeklyTotal: number;
        monthlyTotal: number;
        averagePayment: number;
    }> {
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        const dailyPayments = await this.getPaymentsByDateRange(startOfDay, new Date());
        const weeklyPayments = await this.getPaymentsByDateRange(startOfWeek, new Date());
        const monthlyPayments = await this.getPaymentsByDateRange(startOfMonth, new Date());
        const allPayments = await this.getAllPayments();

        const dailyTotal = dailyPayments.reduce((total, payment) => total + Number(payment.amount), 0);
        const weeklyTotal = weeklyPayments.reduce((total, payment) => total + Number(payment.amount), 0);
        const monthlyTotal = monthlyPayments.reduce((total, payment) => total + Number(payment.amount), 0);
        const averagePayment = allPayments.length > 0 ? allPayments.reduce((total, payment) => total + Number(payment.amount), 0) / allPayments.length : 0;

        return {
            dailyTotal,
            weeklyTotal,
            monthlyTotal,
            averagePayment
        };
    }
}

export default PaymentService;
