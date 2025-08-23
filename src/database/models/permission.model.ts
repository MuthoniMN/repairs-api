import { Column, Entity, JoinTable, ManyToMany } from "typeorm";
import { Base } from "./base.model.js";
import type { Role } from "./index.js";

@Entity('permissions')
export class Permission extends Base {
    @Column()
    title: string

    @Column()
    description: string

    @ManyToMany('Role')
    @JoinTable()
    roles: Role[]
}