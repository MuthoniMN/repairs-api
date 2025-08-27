import { AppDataSource } from "../data-source.js";
import { Company } from "../database/models/company.model.js";
import { ContactInfo } from "../database/models/contactInfo.model.js";
import { PaymentMethod } from "../database/models/paymentMethod.model.js";

export class CompanyService {
    private companyRepository = AppDataSource.getRepository(Company);
    private contactInfoRepository = AppDataSource.getRepository(ContactInfo);
    private paymentMethodRepository = AppDataSource.getRepository(PaymentMethod);

    async getCompanyDetails() {
        try {
            const company = await this.companyRepository.findOne({
                where: {},
                relations: ['contactInfos', 'paymentMethods']
            });

            if (!company) {
                // Create default company if none exists
                return await this.createDefaultCompany();
            }

            return company;
        } catch (error: any) {
            throw new Error(`Failed to get company details: ${error.message}`);
        }
    }

    async updateCompanyDetails(companyData: Partial<Company>) {
        try {
            let company = await this.companyRepository.findOne({
                where: {}
            });

            if (!company) {
                company = this.companyRepository.create(companyData);
            } else {
                this.companyRepository.merge(company, companyData);
            }

            return await this.companyRepository.save(company);
        } catch (error: any) {
            throw new Error(`Failed to update company details: ${error.message}`);
        }
    }

    async addContactInfo(contactInfoData: Partial<ContactInfo>) {
        try {
            let company = await this.companyRepository.findOne({
                where: {}
            });

            if (!company) {
                company = await this.createDefaultCompany();
            }

            const contactInfo = this.contactInfoRepository.create({
                ...contactInfoData,
                company
            });

            return await this.contactInfoRepository.save(contactInfo);
        } catch (error: any) {
            throw new Error(`Failed to add contact info: ${error.message}`);
        }
    }

    async updateContactInfo(id: string, contactInfoData: Partial<ContactInfo>) {
        try {
            const contactInfo = await this.contactInfoRepository.findOne({
                where: { id },
                relations: ['company']
            });

            if (!contactInfo) {
                throw new Error('Contact info not found');
            }

            this.contactInfoRepository.merge(contactInfo, contactInfoData);
            return await this.contactInfoRepository.save(contactInfo);
        } catch (error: any) {
            throw new Error(`Failed to update contact info: ${error.message}`);
        }
    }

    async deleteContactInfo(id: string) {
        try {
            const contactInfo = await this.contactInfoRepository.findOne({
                where: { id }
            });

            if (!contactInfo) {
                throw new Error('Contact info not found');
            }

            await this.contactInfoRepository.remove(contactInfo);
            return { message: 'Contact info deleted successfully' };
        } catch (error: any) {
            throw new Error(`Failed to delete contact info: ${error.message}`);
        }
    }

    async addPaymentMethod(paymentMethodData: Partial<PaymentMethod>) {
        try {
            let company = await this.companyRepository.findOne({
                where: {}
            });

            if (!company) {
                company = await this.createDefaultCompany();
            }

            const paymentMethod = this.paymentMethodRepository.create({
                ...paymentMethodData,
                company
            });

            return await this.paymentMethodRepository.save(paymentMethod);
        } catch (error: any) {
            throw new Error(`Failed to add payment method: ${error.message}`);
        }
    }

    async updatePaymentMethod(id: string, paymentMethodData: Partial<PaymentMethod>) {
        try {
            const paymentMethod = await this.paymentMethodRepository.findOne({
                where: { id },
                relations: ['company']
            });

            if (!paymentMethod) {
                throw new Error('Payment method not found');
            }

            this.paymentMethodRepository.merge(paymentMethod, paymentMethodData);
            return await this.paymentMethodRepository.save(paymentMethod);
        } catch (error: any) {
            throw new Error(`Failed to update payment method: ${error.message}`);
        }
    }

    async deletePaymentMethod(id: string) {
        try {
            const paymentMethod = await this.paymentMethodRepository.findOne({
                where: { id }
            });

            if (!paymentMethod) {
                throw new Error('Payment method not found');
            }

            await this.paymentMethodRepository.remove(paymentMethod);
            return { message: 'Payment method deleted successfully' };
        } catch (error: any) {
            throw new Error(`Failed to delete payment method: ${error.message}`);
        }
    }

    async getAllContacts() {
        try {
            const contacts = await this.contactInfoRepository.find({
                relations: ['company'],
                order: { created_at: 'DESC' }
            });
            return contacts;
        } catch (error: any) {
            throw new Error(`Failed to get all contacts: ${error.message}`);
        }
    }

    async createContacts(contactsData: Partial<ContactInfo>[]) {
        try {
            let company = await this.companyRepository.findOne({
                where: {}
            });

            if (!company) {
                company = await this.createDefaultCompany();
            }

            const contacts = contactsData.map(contactData =>
                this.contactInfoRepository.create({
                    ...contactData,
                    company
                })
            );

            return await this.contactInfoRepository.save(contacts);
        } catch (error: any) {
            throw new Error(`Failed to create contacts: ${error.message}`);
        }
    }

    private async createDefaultCompany() {
        try {
            const defaultCompany = this.companyRepository.create({
                companyName: 'Your Company Name',
                location: 'Company Location'
            });

            return await this.companyRepository.save(defaultCompany);
        } catch (error: any) {
            throw new Error(`Failed to create default company: ${error.message}`);
        }
    }
}

export default CompanyService;
