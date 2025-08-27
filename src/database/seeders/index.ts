import { AppDataSource } from "../../data-source.js";
import type { Seeder } from "./Seeder.js";
import { UserSeeder } from "./UserSeeder.js";
import { RoleSeeder } from "./RoleSeeder.js";
import { PermissionSeeder } from "./PermissionSeeder.js";
import { ClientSeeder } from "./ClientSeeder.js";
import { ContractorSeeder } from "./ContractorSeeder.js";
import { CompanySeeder } from "./CompanySeeder.js";
import { ProductSeeder } from "./ProductSeeder.js";
import { JobSeeder } from "./JobSeeder.js";
import { JobCardSeeder } from "./JobCardSeeder.js";
import { InvoiceSeeder } from "./InvoiceSeeder.js";
import { PaymentSeeder } from "./PaymentSeeder.js";
import { ExpenseSeeder } from "./ExpenseSeeder.js";
import { StockSeeder } from "./StockSeeder.js";
import { SupplierSeeder } from "./SupplierSeeder.js";
import { InviteSeeder } from "./InviteSeeder.js";

class DatabaseSeeder {
    private seeders: Seeder[] = [];

    constructor() {
        this.seeders = [
            new RoleSeeder(),
            new PermissionSeeder(),
            new UserSeeder(),
            new ClientSeeder(),
            new ContractorSeeder(),
            new CompanySeeder(),
            new ProductSeeder(),
            new SupplierSeeder(),
            new StockSeeder(),
            new JobSeeder(),
            new JobCardSeeder(),
            new InvoiceSeeder(),
            new PaymentSeeder(),
            new ExpenseSeeder(),
            new InviteSeeder(),
        ];
    }

    async run(): Promise<void> {
        try {
            if (!AppDataSource.isInitialized) {
                await AppDataSource.initialize();
                console.log("Database connected successfully");
            }

            for (const seeder of this.seeders) {
                console.log(`Running ${seeder.constructor.name}...`);
                await seeder.run();
                console.log(`${seeder.constructor.name} completed successfully`);
            }

            console.log("All seeders completed successfully");
        } catch (error) {
            console.error("Error running seeders:", error);
            throw error;
        } finally {
            await AppDataSource.destroy();
        }
    }
}

export { DatabaseSeeder };
