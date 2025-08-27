import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { Base } from "./base.model.js";
import type { Company } from "./company.model.js";

@Entity('contact_infos')
export class ContactInfo extends Base {
    @Column({ nullable: false })
    phoneNumber: string;

    @Column({ nullable: true })
    ussdCode: string;

    @Column({ nullable: false })
    email: string;

    @ManyToOne('Company', (company: Company) => company.contactInfos)
    company: Company;
}
