import { Column, Entity, JoinColumn, OneToMany } from "typeorm";
import { Base } from "./base.model.js";
import type { ContactInfo } from "./contactInfo.model.js";
import type { PaymentMethod } from "./paymentMethod.model.js";
import type { Invite } from "./invite.model.js";

@Entity('companies')
export class Company extends Base {
    @Column({ nullable: false })
    companyName: string;

    @Column({ nullable: true })
    logo: string;

    @Column({ nullable: true })
    letterhead: string;

    @Column({ nullable: false })
    location: string;

    @OneToMany('ContactInfo', (contactInfo: ContactInfo) => contactInfo.company)
    @JoinColumn({ name: 'contact_id' })
    contactInfos: ContactInfo[];

    @OneToMany('PaymentMethod', (paymentMethod: PaymentMethod) => paymentMethod.company)
    @JoinColumn({ name: 'payment_id' })
    paymentMethods: PaymentMethod[];

    @OneToMany('Invite', (invite: Invite) => invite.company)
    invites: Invite[];
}
