import { Router } from "express";
import CompanyService from "../services/CompanyService.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();
router.use(authMiddleware);
const companyService = new CompanyService();

/**
 * @swagger
 * /company:
 *   get:
 *     summary: Get company details
 *     tags: [Company]
 *     responses:
 *       200:
 *         description: Company details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Company'
 *       500:
 *         description: Internal server error
 */
router.get("/", async (req: any, res: any) => {
    try {
        const company = await companyService.getCompanyDetails();
        res.json(company);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /company:
 *   put:
 *     summary: Update company details
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               companyName:
 *                 type: string
 *               logo:
 *                 type: string
 *               letterhead:
 *                 type: string
 *               location:
 *                 type: string
 *     responses:
 *       200:
 *         description: Company details updated successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.put("/", authMiddleware, roleMiddleware(['admin']), async (req: any, res: any) => {
    try {
        const companyData = req.body;
        const updatedCompany = await companyService.updateCompanyDetails(companyData);
        res.json(updatedCompany);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /company/contacts:
 *   get:
 *     summary: Get all company contacts
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all company contacts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ContactInfo'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/contacts", authMiddleware, async (req: any, res: any) => {
    try {
        const contacts = await companyService.getAllContacts();
        res.json(contacts);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /company/contact:
 *   post:
 *     summary: Add contact information
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - phoneNumber
 *               - email
 *             properties:
 *               phoneNumber:
 *                 type: string
 *               ussdCode:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Contact information added successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post("/contact", authMiddleware, roleMiddleware(['admin']), async (req: any, res: any) => {
    try {
        const contactInfoData = req.body;
        const contactInfo = await companyService.addContactInfo(contactInfoData);
        res.json(contactInfo);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /company/contacts:
 *   post:
 *     summary: Create multiple contacts
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               required:
 *                 - phoneNumber
 *                 - email
 *               properties:
 *                 phoneNumber:
 *                   type: string
 *                 ussdCode:
 *                   type: string
 *                 email:
 *                   type: string
 *     responses:
 *       201:
 *         description: Contacts created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ContactInfo'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post("/contacts", authMiddleware, roleMiddleware(['admin']), async (req: any, res: any) => {
    try {
        const contactsData = req.body;
        const contacts = await companyService.createContacts(contactsData);
        res.status(201).json(contacts);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /company/contact/{id}:
 *   put:
 *     summary: Update contact information
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phoneNumber:
 *                 type: string
 *               ussdCode:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Contact information updated successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Contact info not found
 *       500:
 *         description: Internal server error
 */
router.put("/contact/:id", authMiddleware, roleMiddleware(['admin']), async (req: any, res: any) => {
    try {
        const { id } = req.params;
        const contactInfoData = req.body;
        const updatedContactInfo = await companyService.updateContactInfo(id, contactInfoData);
        res.json(updatedContactInfo);
    } catch (error: any) {
        if (error.message === 'Contact info not found') {
            res.status(404).json({ error: error.message });
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * @swagger
 * /company/contact/{id}:
 *   delete:
 *     summary: Delete contact information
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Contact information deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Contact info not found
 *       500:
 *         description: Internal server error
 */
router.delete("/contact/:id", authMiddleware, roleMiddleware(['admin']), async (req: any, res: any) => {
    try {
        const { id } = req.params;
        const result = await companyService.deleteContactInfo(id);
        res.json(result);
    } catch (error: any) {
        if (error.message === 'Contact info not found') {
            res.status(404).json({ error: error.message });
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * @swagger
 * /company/payment-method:
 *   post:
 *     summary: Add payment method
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - methodName
 *             properties:
 *               methodName:
 *                 type: string
 *               description:
 *                 type: string
 *               accountDetails:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment method added successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post("/payment-method", authMiddleware, roleMiddleware(['admin']), async (req: any, res: any) => {
    try {
        const paymentMethodData = req.body;
        const paymentMethod = await companyService.addPaymentMethod(paymentMethodData);
        res.json(paymentMethod);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /company/payment-method/{id}:
 *   put:
 *     summary: Update payment method
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               methodName:
 *                 type: string
 *               description:
 *                 type: string
 *               accountDetails:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment method updated successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Payment method not found
 *       500:
 *         description: Internal server error
 */
router.put("/payment-method/:id", authMiddleware, roleMiddleware(['admin']), async (req: any, res: any) => {
    try {
        const { id } = req.params;
        const paymentMethodData = req.body;
        const updatedPaymentMethod = await companyService.updatePaymentMethod(id, paymentMethodData);
        res.json(updatedPaymentMethod);
    } catch (error: any) {
        if (error.message === 'Payment method not found') {
            res.status(404).json({ error: error.message });
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * @swagger
 * /company/payment-method/{id}:
 *   delete:
 *     summary: Delete payment method
 *     tags: [Company]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Payment method deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Payment method not found
 *       500:
 *         description: Internal server error
 */
router.delete("/payment-method/:id", authMiddleware, roleMiddleware(['admin']), async (req: any, res: any) => {
    try {
        const { id } = req.params;
        const result = await companyService.deletePaymentMethod(id);
        res.json(result);
    } catch (error: any) {
        if (error.message === 'Payment method not found') {
            res.status(404).json({ error: error.message });
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

export default router;
