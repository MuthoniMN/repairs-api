import { AppDataSource } from "../data-source.js";
import { User, Role, Invite, Otp } from "../database/models/index.js";
import * as bcrypt from "bcrypt";
import * as crypto from "crypto";
import jwt from "jsonwebtoken";
import { MoreThan, Repository } from "typeorm";
import MailerService from "./MailerService.js";

class AuthService {
    private userRepository: Repository<User>;
    private inviteRepository: Repository<Invite>;
    private otpRepository: Repository<Otp>;
    private mailerService: MailerService;

    constructor() {
        this.userRepository = AppDataSource.getRepository(User);
        this.inviteRepository = AppDataSource.getRepository(Invite);
        this.otpRepository = AppDataSource.getRepository(Otp);
        this.mailerService = new MailerService();
    }

    async login(email: string, password: string): Promise<{ user: User; accessToken: string; refreshToken: string } | null> {
        const user = await this.userRepository
            .createQueryBuilder("user")
            .addSelect("user.password") // include hidden password
            .leftJoinAndSelect("user.role", "role") // join role relation
            .where("user.email = :email", { email })
            .getOne();
        console.log(user);


        if (!user || !(await bcrypt.compare(password, user.password))) {
            return null;
        }

        // Generate JWT tokens
        const { accessToken, refreshToken } = this.generateToken(user);

        return { user, accessToken, refreshToken };
    }

    async invite(email: string, role: Role): Promise<string> {
        // Check if user already exists
        const existingUser = await this.userRepository.findOne({ where: { email } });

        if (existingUser) {
            throw new Error("User already exists");
        }

        // Check if there's an existing valid invite
        const existingInvite = await this.inviteRepository.findOne({
            where: {
                email,
                used: false,
                expiresAt: MoreThan(new Date())
            }
        });

        if (existingInvite) {
            throw new Error("User already has a valid invitation");
        }

        // Generate invitation token
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        // Create and save invite
        const invite = new Invite();
        invite.email = email;
        invite.token = token;
        invite.expiresAt = expiresAt;
        invite.role = role;
        invite.used = false;

        await this.inviteRepository.save(invite);

        // Send invitation email using MailerService
        await this.mailerService.sendInvitation(email, token);

        return token;
    }

    async createPassword(email: string, password: string, token: string): Promise<boolean> {
        // Find valid invitation
        const invitation = await this.inviteRepository.findOne({
            where: {
                email,
                token,
                used: false,
                expiresAt: MoreThan(new Date())
            },
            relations: ["role"]
        });

        if (!invitation) {
            throw new Error("Invalid or expired invitation token");
        }

        // Check if user already exists (just to be safe)
        const existingUser = await this.userRepository.findOne({ where: { email } });
        if (existingUser) {
            throw new Error("User already exists");
        }

        // Create new user
        const user = new User();
        user.email = email;
        user.password = password;
        user.role = invitation.role;
        user.name = email.split('@')[0] || 'User'; // Default name from email or 'User'

        await this.userRepository.save(user);

        // Mark invitation as used
        invitation.used = true;
        await this.inviteRepository.save(invitation);

        return true;
    }

    async resetPassword(email: string, password: string): Promise<boolean> {
        const user = await this.userRepository.findOne({ where: { email } });

        if (!user) {
            throw new Error("User not found");
        }

        user.password = password;
        await this.userRepository.save(user);

        return true;
    }

    async sendOtp(email: string): Promise<string> {
        // Generate 6-digit OTP
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Create and save OTP
        const otp = new Otp();
        otp.email = email;
        otp.code = code;
        otp.expiresAt = expiresAt;
        otp.used = false;

        await this.otpRepository.save(otp);

        // Send OTP via email using MailerService
        await this.mailerService.sendOtp(email, code);

        return code;
    }

    async verifyOtp(email: string, code: string): Promise<boolean> {
        // Find valid OTP
        const otpRecord = await this.otpRepository.findOne({
            where: {
                email,
                code,
                used: false,
                expiresAt: MoreThan(new Date())
            }
        });

        if (!otpRecord) {
            throw new Error("Invalid or expired OTP");
        }

        // Mark OTP as used
        otpRecord.used = true;
        await this.otpRepository.save(otpRecord);

        return true;
    }

    async refreshToken(token: string): Promise<{ accessToken: string } | null> {
        try {
            const refreshSecret = process.env.JWT_REFRESH_KEY || 'fallback-refresh-secret';
            const payload = jwt.verify(token, refreshSecret) as any;

            const user = await this.userRepository.findOne({ where: { id: payload.id } });

            if (!user) {
                return null;
            }

            return { accessToken: this.generateToken(user).accessToken };
        } catch (error) {
            return null;
        }
    }

    private generateToken(user: User): { accessToken: string; refreshToken: string } {
        const payload = {
            id: user.id,
            email: user.email,
            role: user.role
        };

        // Use separate secrets for access and refresh tokens
        const accessSecret = process.env.JWT_SECRET_KEY || 'fallback-access-secret';
        const refreshSecret = process.env.JWT_REFRESH_KEY || 'fallback-refresh-secret';

        const accessToken = jwt.sign(payload, accessSecret, { expiresIn: '1d' }); // Access token expires in 15 minutes
        const refreshToken = jwt.sign(payload, refreshSecret, { expiresIn: '7d' }); // Refresh token expires in 7 days

        return { accessToken, refreshToken };
    }
}

export default AuthService;
