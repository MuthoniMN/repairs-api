import { Entity, Column, ManyToOne, OneToMany } from "typeorm";
import { Base } from "./base.model.js";
import type { Supplier, Contractor, JobCard, Stock } from "./index.js";

@Entity('expenses')
export class Expense extends Base {
    @Column()
    ref!: string;

    @Column("decimal", { precision: 12, scale: 2 })
    amount!: number;

    @Column({ type: "enum", enum: ["cash", "mpesa", "bank-transfer"] })
    method!: "cash" | "mpesa" | "bank-transfer";

    @ManyToOne('Supplier', (s: Supplier) => s.payments, { nullable: true })
    supplier?: Supplier;

    @ManyToOne('Contractor', (c: Contractor) => c.payments, { nullable: true })
    contractor?: Contractor;

    @OneToMany('JobCard', (s: JobCard) => s.payment, { nullable: true })
    jobCard?: JobCard;

    @OneToMany('Stock', (c: Stock) => c.payment, { nullable: true })
    stock?: Stock;

}
