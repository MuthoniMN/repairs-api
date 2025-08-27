import ProductService from "./ProductService.js";
import InvoiceService from "./InvoiceService.js";
import PaymentService from "./PaymentService.js";
import ExpenseService from "./ExpenseService.js";
import SaleService from "./SaleService.js";

class DashboardService {
    private productService: ProductService;
    private invoiceService: InvoiceService;
    private paymentService: PaymentService;
    private expenseService: ExpenseService;
    private saleService: SaleService;

    constructor() {
        this.productService = new ProductService();
        this.invoiceService = new InvoiceService();
        this.paymentService = new PaymentService();
        this.expenseService = new ExpenseService();
        this.saleService = new SaleService();
    }

    async getDashboardData(): Promise<any> {
        try {
            const [
                productSummary,
                invoiceSummary,
                paymentSummary,
                expenseSummary,
                paymentStats,
                expenseStats,
                lowStockProducts,
                overdueInvoices,
                recentPayments,
                recentExpenses,
                salesSummary
            ] = await Promise.all([
                this.productService.getProductSummary(),
                this.invoiceService.getInvoiceSummary(),
                this.paymentService.getPaymentSummary(),
                this.expenseService.getExpenseSummary(),
                this.paymentService.getPaymentStats(),
                this.expenseService.getExpenseStats(),
                this.productService.getLowStockProducts(),
                this.invoiceService.getOverdueInvoices(),
                this.paymentService.getRecentPayments(5),
                this.expenseService.getRecentExpenses(5),
                this.saleService.getSalesSummary()
            ]);

            return {
                overview: {
                    totalProducts: productSummary.totalProducts,
                    totalInvoices: invoiceSummary.totalInvoices,
                    totalPayments: paymentSummary.totalPayments,
                    totalExpenses: expenseSummary.totalExpenses,
                    totalRevenue: paymentSummary.totalAmount,
                    totalExpenseAmount: expenseSummary.totalAmount,
                    netProfit: paymentSummary.totalAmount - expenseSummary.totalAmount
                },
                inventory: {
                    lowStockCount: productSummary.lowStockCount,
                    totalStockValue: productSummary.totalStockValue,
                    lowStockProducts: lowStockProducts.map((p: any) => ({
                        id: p.id,
                        title: p.title,
                        quantity: p.quantity,
                        reorderLevel: p.reorderLevel
                    }))
                },
                financials: {
                    revenue: {
                        total: paymentSummary.totalAmount,
                        daily: paymentStats.dailyTotal,
                        weekly: paymentStats.weeklyTotal,
                        monthly: paymentStats.monthlyTotal,
                        average: paymentStats.averagePayment
                    },
                    expenses: {
                        total: expenseSummary.totalAmount,
                        daily: expenseStats.dailyTotal,
                        weekly: expenseStats.weeklyTotal,
                        monthly: expenseStats.monthlyTotal,
                        average: expenseStats.averageExpense,
                        supplierTotal: expenseStats.supplierTotal,
                        contractorTotal: expenseStats.contractorTotal
                    },
                    paymentMethods: paymentSummary.byMethod,
                    expenseTypes: expenseSummary.byType
                },
                alerts: {
                    overdueInvoices: overdueInvoices.map((inv: any) => ({
                        id: inv.id,
                        ref: inv.ref,
                        amount: inv.amount,
                        dueDate: inv.due_date
                    })),
                    lowStockCount: productSummary.lowStockCount
                },
                recentActivity: {
                    payments: recentPayments.map((p: any) => ({
                        id: p.id,
                        amount: p.amount,
                        method: p.method,
                        created_at: p.created_at
                    })),
                    expenses: recentExpenses.map((e: any) => ({
                        id: e.id,
                        amount: e.amount,
                        method: e.method,
                        created_at: e.created_at
                    }))
                },
                analytics: {
                    salesByProduct: salesSummary,
                    invoicesByStatus: invoiceSummary.byStatus,
                    paymentsByMethod: paymentSummary.byMethod,
                    expensesByType: expenseSummary.byType
                }
            };
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
            throw new Error("Failed to fetch dashboard data");
        }
    }

    async getFinancialSummary(): Promise<any> {
        try {
            const [paymentSummary, expenseSummary, paymentStats, expenseStats] = await Promise.all([
                this.paymentService.getPaymentSummary(),
                this.expenseService.getExpenseSummary(),
                this.paymentService.getPaymentStats(),
                this.expenseService.getExpenseStats()
            ]);

            return {
                revenue: paymentSummary.totalAmount,
                expenses: expenseSummary.totalAmount,
                netProfit: paymentSummary.totalAmount - expenseSummary.totalAmount,
                dailyRevenue: paymentStats.dailyTotal,
                dailyExpenses: expenseStats.dailyTotal,
                weeklyRevenue: paymentStats.weeklyTotal,
                weeklyExpenses: expenseStats.weeklyTotal,
                monthlyRevenue: paymentStats.monthlyTotal,
                monthlyExpenses: expenseStats.monthlyTotal
            };
        } catch (error) {
            console.error("Error fetching financial summary:", error);
            throw new Error("Failed to fetch financial summary");
        }
    }

    async getInventoryOverview(): Promise<any> {
        try {
            const [productSummary, lowStockProducts] = await Promise.all([
                this.productService.getProductSummary(),
                this.productService.getLowStockProducts()
            ]);

            return {
                totalProducts: productSummary.totalProducts,
                totalStockValue: productSummary.totalStockValue,
                lowStockCount: productSummary.lowStockCount,
                lowStockProducts: lowStockProducts.map((p: any) => ({
                    id: p.id,
                    title: p.title,
                    quantity: p.quantity,
                    reorderLevel: p.reorderLevel,
                    unitPrice: p.unitPrice
                }))
            };
        } catch (error) {
            console.error("Error fetching inventory overview:", error);
            throw new Error("Failed to fetch inventory overview");
        }
    }

    async getRecentActivity(): Promise<any> {
        try {
            const [recentPayments, recentExpenses] = await Promise.all([
                this.paymentService.getRecentPayments(10),
                this.expenseService.getRecentExpenses(10)
            ]);

            return {
                payments: recentPayments,
                expenses: recentExpenses
            };
        } catch (error) {
            console.error("Error fetching recent activity:", error);
            throw new Error("Failed to fetch recent activity");
        }
    }
}

export default DashboardService;
