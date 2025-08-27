import { AppDataSource } from "../data-source.js";
import { Expense, Supplier, Contractor } from "../database/models/index.js";
import { Repository } from "typeorm";

class ExpenseService {
    private expenseRepository: Repository<Expense>;
    private supplierRepository: Repository<Supplier>;
    private contractorRepository: Repository<Contractor>;

    constructor() {
        this.expenseRepository = AppDataSource.getRepository(Expense);
        this.supplierRepository = AppDataSource.getRepository(Supplier);
        this.contractorRepository = AppDataSource.getRepository(Contractor);
    }

    async createExpense(expenseData: Partial<Expense>): Promise<Expense> {
        const expense = this.expenseRepository.create(expenseData);
        return await this.expenseRepository.save(expense);
    }

    async updateExpense(expenseData: Partial<Expense>): Promise<Expense> {
        if (!expenseData.id) {
            throw new Error("Expense ID is required for update");
        }

        const expense = await this.expenseRepository.findOne({ where: { id: expenseData.id } });
        if (!expense) {
            throw new Error("Expense not found");
        }

        Object.assign(expense, expenseData);
        return await this.expenseRepository.save(expense);
    }

    async deleteExpense(id: string): Promise<boolean> {
        const expense = await this.expenseRepository.findOne({ where: { id } });
        if (!expense) {
            throw new Error("Expense not found");
        }

        await this.expenseRepository.softDelete(id);
        return true;
    }

    async getExpense(id: string): Promise<Expense | null> {
        return await this.expenseRepository.findOne({
            where: { id },
            relations: ["supplier", "contractor", "stock", "jobCard"]
        });
    }

    async getAllExpenses(): Promise<Expense[]> {
        return await this.expenseRepository.find({
            relations: ["supplier", "contractor", "stock", "jobCard"]
        });
    }

    async getExpensesBySupplier(supplierId: string): Promise<Expense[]> {
        return await this.expenseRepository.find({
            where: { supplier: { id: supplierId } },
            relations: ["supplier", "contractor"]
        });
    }

    async getExpensesByContractor(contractorId: string): Promise<Expense[]> {
        return await this.expenseRepository.find({
            where: { contractor: { id: contractorId } },
            relations: ["supplier", "contractor"]
        });
    }

    async getTotalExpenses(): Promise<number> {
        const expenses = await this.getAllExpenses();
        return expenses.reduce((total, expense) => total + expense.amount, 0);
    }

    async getTotalExpensesBySupplier(supplierId: string): Promise<number> {
        const expenses = await this.getExpensesBySupplier(supplierId);
        return expenses.reduce((total, expense) => total + expense.amount, 0);
    }

    async getTotalExpensesByContractor(contractorId: string): Promise<number> {
        const expenses = await this.getExpensesByContractor(contractorId);
        return expenses.reduce((total, expense) => total + expense.amount, 0);
    }

    async getExpenseSummary(): Promise<{
        totalExpenses: number;
        totalAmount: number;
        byMethod: Record<string, number>;
        byType: Record<string, number>;
    }> {
        const expenses = await this.getAllExpenses();

        const byMethod: Record<string, number> = {};
        const byType: Record<string, number> = {};
        let totalAmount = 0;

        expenses.forEach(expense => {
            totalAmount += Number(expense.amount);

            // Count by payment method
            byMethod[expense.method] = (byMethod[expense.method] || 0) + 1;

            // Count by type (supplier vs contractor)
            const type = expense.supplier ? 'supplier' : expense.contractor ? 'contractor' : 'other';
            byType[type] = (byType[type] || 0) + 1;
        });

        return {
            totalExpenses: expenses.length,
            totalAmount,
            byMethod,
            byType
        };
    }

    async getRecentExpenses(limit: number = 10): Promise<Expense[]> {
        return await this.expenseRepository.find({
            relations: ["supplier", "contractor"],
            order: { created_at: "DESC" },
            take: limit
        });
    }

    async getExpensesByDateRange(startDate: Date, endDate: Date): Promise<Expense[]> {
        return await this.expenseRepository
            .createQueryBuilder("expense")
            .where("expense.created_at BETWEEN :startDate AND :endDate", { startDate, endDate })
            .leftJoinAndSelect("expense.supplier", "supplier")
            .leftJoinAndSelect("expense.contractor", "contractor")
            .getMany();
    }

    async getExpenseStats(): Promise<{
        dailyTotal: number;
        weeklyTotal: number;
        monthlyTotal: number;
        averageExpense: number;
        supplierTotal: number;
        contractorTotal: number;
    }> {
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        const dailyExpenses = await this.getExpensesByDateRange(startOfDay, new Date());
        const weeklyExpenses = await this.getExpensesByDateRange(startOfWeek, new Date());
        const monthlyExpenses = await this.getExpensesByDateRange(startOfMonth, new Date());
        const allExpenses = await this.getAllExpenses();

        const dailyTotal = dailyExpenses.reduce((total, expense) => total + expense.amount, 0);
        const weeklyTotal = weeklyExpenses.reduce((total, expense) => total + expense.amount, 0);
        const monthlyTotal = monthlyExpenses.reduce((total, expense) => total + expense.amount, 0);
        const averageExpense = allExpenses.length > 0 ? allExpenses.reduce((total, expense) => total + expense.amount, 0) / allExpenses.length : 0;

        const supplierExpenses = allExpenses.filter(expense => expense.supplier);
        const contractorExpenses = allExpenses.filter(expense => expense.contractor);

        const supplierTotal = supplierExpenses.reduce((total, expense) => total + expense.amount, 0);
        const contractorTotal = contractorExpenses.reduce((total, expense) => total + expense.amount, 0);

        return {
            dailyTotal,
            weeklyTotal,
            monthlyTotal,
            averageExpense,
            supplierTotal,
            contractorTotal
        };
    }

    async getContractorPayments(contractorId: string): Promise<Expense[]> {
        return await this.getExpensesByContractor(contractorId);
    }

    async getSupplierPayments(supplierId: string): Promise<Expense[]> {
        return await this.getExpensesBySupplier(supplierId);
    }

    async getContractorTotalPayments(contractorId: string): Promise<number> {
        return await this.getTotalExpensesByContractor(contractorId);
    }

    async getSupplierTotalPayments(supplierId: string): Promise<number> {
        return await this.getTotalExpensesBySupplier(supplierId);
    }
}

export default ExpenseService;
