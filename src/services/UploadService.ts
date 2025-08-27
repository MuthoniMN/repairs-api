import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { AppDataSource } from "../data-source.js";
import { Attachment } from "../database/models/index.js";
import { Repository } from "typeorm";

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!
});

// Set up multer storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

class UploadService {
    private attachmentRepository: Repository<Attachment>;

    constructor() {
        this.attachmentRepository = AppDataSource.getRepository(Attachment);
    }

    async addNewAttachment(title: string, file: Express.Multer.File) {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    resource_type: "auto",
                    folder: "attachments",
                    public_id: `${title}-${Date.now()}`
                },
                async (error, result) => {
                    if (error) {
                        reject(new Error("Failed to upload file to Cloudinary"));
                    } else {
                        try {
                            // Save to database
                            const attachment = new Attachment();
                            attachment.title = title;
                            attachment.link = result!.secure_url;

                            const savedAttachment = await this.attachmentRepository.save(attachment);
                            resolve(savedAttachment);
                        } catch (dbError) {
                            reject(new Error("Failed to save attachment to database"));
                        }
                    }
                }
            );

            // Convert buffer to stream for Cloudinary
            uploadStream.end(file.buffer);
        });
    }

    async fetchAttachmentById(id: string) {
        return await this.attachmentRepository.findOne({ where: { id } });
    }

    async fetchAllProductAttachments(productId: string) {
        return await this.attachmentRepository.find({
            where: { product: { id: productId } },
            relations: ["product"]
        });
    }

    async fetchAllJobCardAttachments(jobCardId: string) {
        return await this.attachmentRepository.find({
            where: { card: { id: jobCardId } },
            relations: ["card"]
        });
    }

    async uploadProfilePicture(file: Express.Multer.File) {
        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    resource_type: "image",
                    folder: "profile-pictures",
                    transformation: [
                        { width: 200, height: 200, crop: "fill" },
                        { quality: "auto" }
                    ]
                },
                (error, result) => {
                    if (error) {
                        reject(new Error("Failed to upload profile picture to Cloudinary"));
                    } else {
                        resolve(result);
                    }
                }
            );

            // Convert buffer to stream for Cloudinary
            uploadStream.end(file.buffer);
        });
    }
}

export default UploadService;
