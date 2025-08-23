// src/entities/Expense.ts
import { Entity, Column, ManyToOne } from "typeorm";
import { Base } from "./base.model.js";
import type { Invoice } from "./index.js";

@Entity('payments')
export class Payment extends Base {
    @Column()
    ref!: string;

    @Column("decimal", { precision: 12, scale: 2 })
    amount!: number;

    @Column({ type: "enum", enum: ["cash", "mpesa", "bank-transfer"] })
    method!: "cash" | "mpesa" | "bank-transfer";

    @ManyToOne('Invoice', (s: Invoice) => s.payments, { nullable: true })
    invoice?: Invoice;
}
