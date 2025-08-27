import { Router } from "express";
import ContractorService from "../services/ContractorService.js";
import UploadService from "../services/UploadService.js";
import multer from "multer";
import {
    validateCreateContractor,
    validateUpdateContractor,
    validateContractorPayment,
    handleValidationErrors
} from "../middleware/validationMiddleware.js";

const storage = multer.memoryStorage();
const upload = multer({ storage });

import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);
const contractorService = new ContractorService();
const uploadService = new UploadService();

/**
 * @swagger
 * /contractors/{id}:
 *   get:
 *     summary: Get contractor by ID
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       200:
 *         description: Contractor details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 phoneNumber:
 *                   type: string
 *                 availability:
 *                   type: string
 *       404:
 *         description: Contractor not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", async (req, res) => {
    try {
        const contractor = await contractorService.fetchContractor(req.params.id);
        if (!contractor) {
            return res.status(404).json({ error: "Contractor not found" });
        }
        res.json(contractor);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

router.get("/", async (req, res) => {
    try {
        const contractors = await contractorService.getAllContractors();
        res.json(contractors);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors:
 *   get:
 *     summary: Get all contractors
 *     tags: [Contractors]
 *     responses:
 *       200:
 *         description: List of all contractors
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   email:
 *                     type: string
 *                   phoneNumber:
 *                     type: string
 *                   availability:
 *                     type: string
 *       500:
 *         description: Internal server error
 */
router.post("/", validateCreateContractor, handleValidationErrors, async (req: any, res: any) => {
    try {
        const contractorData = {
            ...req.body,
            added_by: req.user.id // Assigning the logged-in user
        };
        const contractor = await contractorService.createContractor(contractorData);
        res.status(201).json(contractor);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors/{id}:
 *   put:
 *     summary: Update contractor
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phoneNumber:
 *                 type: string
 *               availability:
 *                 type: string
 *                 enum: [available, busy, unavailable]
 *     responses:
 *       200:
 *         description: Contractor updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.put("/:id", upload.single("profilePicture"), validateUpdateContractor, handleValidationErrors, async (req: any, res: any) => {
    try {
        const contractorData = {
            id: req.params.id,
            ...req.body
        };

        // Handle profile picture upload if provided
        if (req.file) {
            const uploadResult: any = await uploadService.uploadProfilePicture(req.file);
            contractorData.profilePicture = uploadResult.secure_url;
        }

        const contractor = await contractorService.updateContractor(contractorData);
        res.json(contractor);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors/{id}:
 *   delete:
 *     summary: Delete contractor
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       204:
 *         description: Contractor deleted successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", async (req, res) => {
    try {
        await contractorService.deleteContractor(req.params.id);
        res.status(204).send();
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors/{id}/job-cards:
 *   get:
 *     summary: Get contractor's job cards
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       200:
 *         description: List of contractor's job cards
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   title:
 *                     type: string
 *                   status:
 *                     type: string
 *       500:
 *         description: Internal server error
 */
router.get("/:id/job-cards", async (req, res) => {
    try {
        const jobCards = await contractorService.fetchContractorJobCards(req.params.id);
        res.json(jobCards);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors/{id}/clients:
 *   get:
 *     summary: Get contractor's clients
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       200:
 *         description: List of contractor's clients
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Client'
 *       500:
 *         description: Internal server error
 */
router.get("/:id/clients", async (req, res) => {
    try {
        const clients = await contractorService.fetchContractorClients(req.params.id);
        res.json(clients);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors/{id}/payments:
 *   get:
 *     summary: Get contractor's payments
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       200:
 *         description: List of contractor's payments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   amount:
 *                     type: number
 *                   method:
 *                     type: string
 *                   status:
 *                     type: string
 *       500:
 *         description: Internal server error
 */
router.get("/:id/payments", async (req, res) => {
    try {
        const payments = await contractorService.fetchContractorPayments(req.params.id);
        res.json(payments);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors/{id}/payments:
 *   post:
 *     summary: Add payment to contractor
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - method
 *             properties:
 *               amount:
 *                 type: number
 *               method:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Payment added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 amount:
 *                   type: number
 *                 method:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post("/:id/payments", validateContractorPayment, handleValidationErrors, async (req: any, res: any) => {
    try {
        const payment = await contractorService.addPaymentToContractor(req.params.id, req.body);
        res.status(201).json(payment);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors/{id}/payment-history:
 *   get:
 *     summary: Get contractor's payment history
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       200:
 *         description: Contractor's payment history
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   date:
 *                     type: string
 *                     format: date-time
 *                   amount:
 *                     type: number
 *                   method:
 *                     type: string
 *                   status:
 *                     type: string
 *       500:
 *         description: Internal server error
 */
router.get("/:id/payment-history", async (req, res) => {
    try {
        const paymentHistory = await contractorService.getContractorPaymentHistory(req.params.id);
        res.json(paymentHistory);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors/{id}/total-earnings:
 *   get:
 *     summary: Get contractor's total earnings
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       200:
 *         description: Contractor's total earnings
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalEarnings:
 *                   type: number
 *       500:
 *         description: Internal server error
 */
router.get("/:id/total-earnings", async (req, res) => {
    try {
        const totalEarnings = await contractorService.getContractorTotalEarnings(req.params.id);
        res.json({ totalEarnings });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /contractors/{id}/outstanding-balance:
 *   get:
 *     summary: Get contractor's outstanding balance
 *     tags: [Contractors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contractor ID
 *     responses:
 *       200:
 *         description: Contractor's outstanding balance
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 outstandingBalance:
 *                   type: number
 *       500:
 *         description: Internal server error
 */
router.get("/:id/outstanding-balance", async (req, res) => {
    try {
        const outstandingBalance = await contractorService.getContractorOutstandingBalance(req.params.id);
        res.json({ outstandingBalance });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
