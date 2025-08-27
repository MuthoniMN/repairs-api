import { Column, Entity, ManyToOne } from "typeorm";
import { Base } from "./base.model.js";
import type { Company } from "./company.model.js";

@Entity('payment_methods')
export class PaymentMethod extends Base {
    @Column({ nullable: false })
    methodName: string;

    @Column({ nullable: true })
    description: string;

    @Column({ nullable: true })
    accountDetails: string;

    @ManyToOne('Company', (company: Company) => company.paymentMethods)
    company: Company;
}
