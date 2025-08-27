import { AppDataSource } from "../../data-source.js";
import { Expense } from "../models/expense.model.js";
import type { Seeder } from "./Seeder.js";
import { Supplier } from "../models/supplier.model.js";
import { Contractor } from "../models/contractor.model.js";

export class ExpenseSeeder implements Seeder {
    async run(): Promise<void> {
        const expenseRepository = AppDataSource.getRepository(Expense);
        const supplierRepository = AppDataSource.getRepository(Supplier);
        const contractorRepository = AppDataSource.getRepository(Contractor);

        const suppliers = await supplierRepository.find();
        const contractors = await contractorRepository.find();

        const sampleSupplier = suppliers[0] as Supplier;
        const sampleContractor = contractors[0] as Contractor;

        const expenses: Partial<Expense>[] = [
            {
                ref: "EXP-001",
                amount: 150.00,
                method: "bank-transfer",
                supplier: sampleSupplier
            },
            {
                ref: "EXP-002",
                amount: 75.50,
                method: "mpesa",
                contractor: sampleContractor
            },
            {
                ref: "EXP-003",
                amount: 200.00,
                method: "cash",
                supplier: sampleSupplier
            }
        ];

        for (const expenseData of expenses) {
            if (expenseData.ref && (expenseData.supplier || expenseData.contractor)) {
                const existingExpense = await expenseRepository.findOne({ where: { ref: expenseData.ref } });
                if (!existingExpense) {
                    const expense = expenseRepository.create(expenseData);
                    await expenseRepository.save(expense);
                    console.log(`Created expense: ${expense.ref}`);
                }
            }
        }
    }
}
