import { Router } from "express";
import InviteService from "../services/InviteService.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();
router.use(authMiddleware);
const inviteService = new InviteService();

/**
 * @swagger
 * /invites:
 *   get:
 *     summary: Get all invites
 *     tags: [Invites]
 *     responses:
 *       200:
 *         description: List of all invites
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   email:
 *                     type: string
 *                   status:
 *                     type: string
 *                   created_at:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/", async (req, res) => {
    try {
        const invites = await inviteService.getAllInvites();
        res.json(invites);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invites/{id}:
 *   get:
 *     summary: Get invite by ID
 *     tags: [Invites]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invite ID
 *     responses:
 *       200:
 *         description: Invite details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 email:
 *                   type: string
 *                 status:
 *                   type: string
 *                 created_at:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Invite not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", async (req, res) => {
    try {
        const invite = await inviteService.fetchInvite(req.params.id);
        if (!invite) {
            return res.status(404).json({ error: "Invite not found" });
        }
        res.json(invite);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invites/email/{email}:
 *   get:
 *     summary: Get invite by email
 *     tags: [Invites]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Email address
 *     responses:
 *       200:
 *         description: Invite details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 email:
 *                   type: string
 *                 status:
 *                   type: string
 *                 created_at:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Invite not found
 *       500:
 *         description: Internal server error
 */
router.get("/email/:email", async (req, res) => {
    try {
        const invite = await inviteService.fetchInviteByEmail(req.params.email);
        if (!invite) {
            return res.status(404).json({ error: "Invite not found" });
        }
        res.json(invite);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invites:
 *   post:
 *     summary: Create new invite
 *     tags: [Invites]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       201:
 *         description: Invite created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 email:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post("/", async (req, res) => {
    try {
        const invite = await inviteService.createInvite(req.body);
        res.status(201).json(invite);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invites/{id}:
 *   put:
 *     summary: Update invite
 *     tags: [Invites]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invite ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Invite updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 email:
 *                   type: string
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.put("/:id", async (req, res) => {
    try {
        const invite = await inviteService.updateInvite({
            id: req.params.id,
            ...req.body
        });
        res.json(invite);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * @swagger
 * /invites/{id}:
 *   delete:
 *     summary: Delete invite
 *     tags: [Invites]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Invite ID
 *     responses:
 *       204:
 *         description: Invite deleted successfully
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", async (req, res) => {
    try {
        await inviteService.deleteInvite(req.params.id);
        res.status(204).send();
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
