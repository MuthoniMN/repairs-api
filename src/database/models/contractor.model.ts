import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from "typeorm"
import { Base } from "./base.model.js";
import type { User, JobCard, Expense } from "./index.js";

enum ContractorAvailability {
    "AVAILABLE" = 'available',
    "BUSY" = "busy",
    "UNAVAILABLE" = 'unavailable'
}

@Entity('contractors')
export class Contractor extends Base {
    @Column({ nullable: false })
    name: string

    @Column({ unique: true })
    email: string

    @Column({ unique: true })
    phoneNumber: string

    @Column()
    location: string

    @Column()
    expertise: string

    @Column()
    specialties: string

    @Column({ type: 'float' })
    rating: number

    @Column({
        type: 'enum',
        enum: ContractorAvailability,
        default: ContractorAvailability.AVAILABLE
    })
    status: string

    @Column({ nullable: true })
    profilePicture: string

    @Column({ nullable: true, type: 'date' })
    last_paid_on: Date

    @ManyToOne('User', (user: User) => user.contractors, { nullable: true })
    added_by: User

    @ManyToOne('JobCard', (card: JobCard) => card.contractor)
    cards: JobCard[]

    @OneToMany('Expense', (exp: Expense) => exp.contractor)
    @JoinColumn({ name: 'expense_id' })
    payments: Expense[]
}
