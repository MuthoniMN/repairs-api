import { Column, Entity } from "typeorm";
import { Base } from "./base.model.js";

@Entity('otps')
export class Otp extends Base {
    @Column({ unique: true })
    email: string;

    @Column()
    code: string;

    @Column()
    expiresAt: Date;

    @Column({ default: false })
    used: boolean;
}
