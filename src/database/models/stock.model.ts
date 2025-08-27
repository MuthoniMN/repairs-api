import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToOne } from "typeorm"
import { Base } from "./base.model.js";
import type { Supplier, Product, Expense } from "./index.js";

@Entity('stocks')
export class Stock extends Base {
    @Column()
    batch_number: string

    @Column({ type: 'int' })
    quantity: number

    @ManyToOne('Supplier', (supp: Supplier) => supp.stocks, { nullable: true })
    supplier: Supplier

    @ManyToOne('Product', (prod: Product) => prod.stocks, { nullable: true })
    product: Product | null

    @OneToOne('Expense', (e: Expense) => e.stock, { nullable: true })
    @JoinColumn({ name: 'expense_id' })
    payment: Expense
}
