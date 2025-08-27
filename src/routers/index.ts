import { Router } from "express";
import ProductRouter from "./ProductRouter.js";
import InvoiceRouter from "./InvoiceRouter.js";
import PaymentRouter from "./PaymentRouter.js";
import ExpenseRouter from "./ExpenseRouter.js";
import ClientRouter from "./ClientRouter.js";
import ContractorRouter from "./ContractorRouter.js";
import UserRouter from "./UserRouter.js";
import InviteRouter from "./InviteRouter.js";
import AuthRouter from "./AuthRouter.js";
import SaleRouter from "./SaleRouter.js";
import CompanyRouter from "./CompanyRouter.js";
import JobRouter from "./JobRouter.js";
import RolePermissionRouter from "./RolePermissionRouter.js";
import StockRouter from "./StockRouter.js";
import SupplierRouter from "./SupplierRouter.js";
import DashboardService from "../services/DashboardService.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();
const dashboardService = new DashboardService();

router.use("/auth", AuthRouter);
// Apply auth middleware to all routes except auth routes
router.use(authMiddleware);

// Mount all routers
router.use("/products", ProductRouter);
router.use("/invoices", InvoiceRouter);
router.use("/payments", PaymentRouter);
router.use("/expenses", ExpenseRouter);
router.use("/clients", ClientRouter);
router.use("/contractors", ContractorRouter);
router.use("/users", UserRouter);
router.use("/invites", InviteRouter);
router.use("/sales", SaleRouter);
router.use("/company", CompanyRouter);
router.use("/jobs", JobRouter);
router.use("/", RolePermissionRouter);
router.use("/stocks", StockRouter);
router.use("/suppliers", SupplierRouter);

// Dashboard endpoints

/**
 * @swagger
 * /dashboard:
 *   get:
 *     summary: Get dashboard overview data
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Dashboard overview data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalClients:
 *                   type: number
 *                 totalInvoices:
 *                   type: number
 *                 totalRevenue:
 *                   type: number
 *                 pendingInvoices:
 *                   type: number
 *       500:
 *         description: Internal server error
 */
router.get("/dashboard", async (req, res) => {
    try {
        const dashboardData = await dashboardService.getDashboardData();
        res.json(dashboardData);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /dashboard/financial-summary:
 *   get:
 *     summary: Get financial summary
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Financial summary data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalRevenue:
 *                   type: number
 *                 totalExpenses:
 *                   type: number
 *                 netProfit:
 *                   type: number
 *                 monthlyBreakdown:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       month:
 *                         type: string
 *                       revenue:
 *                         type: number
 *                       expenses:
 *                         type: number
 *       500:
 *         description: Internal server error
 */
router.get("/dashboard/financial-summary", async (req, res) => {
    try {
        const financialSummary = await dashboardService.getFinancialSummary();
        res.json(financialSummary);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /dashboard/inventory-overview:
 *   get:
 *     summary: Get inventory overview
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Inventory overview data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalProducts:
 *                   type: number
 *                 lowStockItems:
 *                   type: number
 *                 outOfStockItems:
 *                   type: number
 *                 inventoryValue:
 *                   type: number
 *       500:
 *         description: Internal server error
 */
router.get("/dashboard/inventory-overview", async (req, res) => {
    try {
        const inventoryOverview = await dashboardService.getInventoryOverview();
        res.json(inventoryOverview);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /dashboard/recent-activity:
 *   get:
 *     summary: Get recent activity
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Recent activity data
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                   description:
 *                     type: string
 *                   timestamp:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/dashboard/recent-activity", async (req, res) => {
    try {
        const recentActivity = await dashboardService.getRecentActivity();
        res.json(recentActivity);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
