import { Router } from "express";
import SaleService from "../services/SaleService.js";
import UploadService from "../services/UploadService.js";
import multer from "multer";
import authMiddleware from "../middleware/authMiddleware.js";

const storage = multer.memoryStorage();
const upload = multer({ storage });

const router = Router();
router.use(authMiddleware);
const saleService = new SaleService();
const uploadService = new UploadService();

/**
 * @swagger
 * /sales:
 *   post:
 *     summary: Create new sale
 *     tags: [Sales]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *               - price
 *             properties:
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: number
 *               price:
 *                 type: number
 *     responses:
 *       201:
 *         description: Sale created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 productId:
 *                   type: string
 *                 quantity:
 *                   type: number
 *                 price:
 *                   type: number
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post("/", upload.single("file"), async (req, res) => {
    try {
        const saleData = {
            productId: req.body.productId,
            quantity: req.body.quantity,
            price: req.body.price,
        };

        const sale = await saleService.createSale(saleData);

        if (req.file) {
            const attachment = await uploadService.addNewAttachment(req.body.title, req.file);
            // Optionally, you can link the attachment to the sale here if needed
        }

        res.status(201).json(sale);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /sales:
 *   get:
 *     summary: Get all sales
 *     tags: [Sales]
 *     responses:
 *       200:
 *         description: List of all sales
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   productId:
 *                     type: string
 *                   quantity:
 *                     type: number
 *                   price:
 *                     type: number
 *       500:
 *         description: Internal server error
 */
router.get("/", async (req, res) => {
    try {
        const sales = await saleService.getAllSales();
        res.json(sales);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
