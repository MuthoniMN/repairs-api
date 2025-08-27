import { AppDataSource } from "../../data-source.js";
import { Payment } from "../models/payment.model.js";
import type { Seeder } from "./Seeder.js";
import { Invoice } from "../models/invoice.model.js";

export class PaymentSeeder implements Seeder {
    async run(): Promise<void> {
        const paymentRepository = AppDataSource.getRepository(Payment);
        const invoiceRepository = AppDataSource.getRepository(Invoice);

        const invoices = await invoiceRepository.find();
        const sampleInvoice = invoices[0] as Invoice;

        const payments: Partial<Payment>[] = [
            {
                ref: "PAY-001",
                amount: 100.00,
                method: "mpesa",
                invoice: sampleInvoice
            },
            {
                ref: "PAY-002",
                amount: 50.00,
                method: "cash",
                invoice: sampleInvoice
            },
            {
                ref: "PAY-003",
                amount: 69.99,
                method: "bank-transfer",
                invoice: sampleInvoice
            }
        ];

        for (const paymentData of payments) {
            if (paymentData.ref && paymentData.invoice) {
                const existingPayment = await paymentRepository.findOne({ where: { ref: paymentData.ref } });
                if (!existingPayment) {
                    const payment = paymentRepository.create(paymentData);
                    await paymentRepository.save(payment);
                    console.log(`Created payment: ${payment.ref}`);
                }
            }
        }
    }
}
