import { Column, Entity, JoinTable, ManyToMany, ManyToOne, OneToMany } from "typeorm"
import { Base } from "./base.model.js";
import type { User, Product, Stock, Expense } from "./index.js";

@Entity('suppliers')
export class Supplier extends Base {
    @Column({ nullable: false })
    company: string

    @Column({ unique: true })
    email: string

    @Column({ unique: true })
    phoneNumber: string

    @Column()
    location: string

    @Column()
    leadTime: number

    @ManyToOne('User', (user: User) => user.suppliers, { nullable: true })
    added_by: User

    @ManyToMany('Product')
    @JoinTable()
    products: Product[]

    @OneToMany('Stock', (stock: Stock) => stock.supplier)
    stocks: Stock[]

    @OneToMany('Expense', (exp: Expense) => exp.supplier)
    payments: Expense[]
}
