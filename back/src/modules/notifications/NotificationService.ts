import HttpError from "../../shared/HttpError.js";
import CommentModel from "../comments/model/CommentModel.js";
import CommentDB from "../comments/types/CommentDB.js";
import CompanyModel from "../companies/model/CompanyModel.js";
import CompanyDB from "../companies/types/CompanyDB.js";
import OfferModel from "../offers/models/OfferModel.js";
import { OfferDB } from "../offers/types/OfferDB.js";
import UserModel from "../users/models/UserModel.js";
import UserDB from "../users/types/UserDB.js";
import CreateNotificationDTO from "./dto/CreateNotificationDTO.js";
import NotificationModel from "./model/NotificationModel.js";
import { NotificationType } from "./types/NotificationType.js";
import { RecipientType } from "./types/RecipientType.js";
import { EntityType } from "../../shared/EntityType.js";

export default class NotificationService{
    constructor(
        private readonly notiModel: NotificationModel,
        private readonly userModel: UserModel,
        private readonly companyModel: CompanyModel,
        private readonly commentModel: CommentModel,
        private readonly offerModel: OfferModel
    ){}

    public async createNotification(data: CreateNotificationDTO){
        const checkReference = await this.validateReference(data.referenceType, data.referenceId)
        
        const checkRecipient = await this.validateRecipient(data.recipientType, data.recipientId)

        if(!checkReference){
            throw new HttpError("The reference was not found on the database", 404)
        }

        if(!checkRecipient){
            throw new HttpError("The recipient was not found on the database", 404)
        }

        
        let message;

        if(data.type === NotificationType.COMMENT_REPLY || data.type === NotificationType.OFFER_COMMENT){
            message = await this.createMessage(data, checkReference)
        }

        const newData = {
            ...data,
            message: message ?? data.message
        }

        const result = await this.notiModel.createNotification(newData)

        if(result.affectedRows === 0){
            throw new HttpError("The notification could not be created", 500)
        }

        return {
            message: "Notification created successfully",
            notificationId: result.insertId
        }
    }

    public async setReadNotification(idNoti: number, recipientId: number, recipientType: string){
        const result = await this.notiModel.setReadNotification(idNoti, recipientId, recipientType)

        if(result.affectedRows === 0){
            throw new HttpError("The notification could not be marked as read", 500)
        }

        return {
            message: "Notification marked as read successfully"
        }
    }

    public async getAllNotifications(recipientId: number){
        const result = await this.notiModel.getAll(recipientId)

        return {
            message: "Succesfully got notifications",
            data: result
        }
    }

    public async getNotificationCount(recipientId: number){
        const result = await this.notiModel.getNotificationCount(recipientId)
        
        return {
            message: "Succesfully got notification count",
            data: result
        }
    }

    private async validateReference(
        referenceType: EntityType,
        referenceId: number
    ): Promise<UserDB | CompanyDB | OfferDB | CommentDB | null>{
        switch (referenceType) {
            case EntityType.USER:
                return (await this.userModel.findById(referenceId))
            case EntityType.COMPANY:
                return (await this.companyModel.getById(referenceId))
            case EntityType.OFFER:
                return (await this.offerModel.getById(referenceId))
            case EntityType.COMMENT:
                return (await this.commentModel.getById(referenceId))
        }
    }

    private async validateRecipient(
        recipientType: RecipientType,
        recipientId: number
    ){
        switch (recipientType) {
            case RecipientType.USER:
                return !!(await this.userModel.findById(recipientId))
            
            case RecipientType.COMPANY:
                return !!(await this.companyModel.getById(recipientId))
            
        }
    }

    private async createMessage(data: CreateNotificationDTO, referenceData: ReferenceResult){
        switch(data.type){
            case NotificationType.COMMENT_REPLY:
                if(data.referenceType === EntityType.COMMENT){
                    const comment = referenceData as CommentDB
                    const offer = await this.offerModel.getById(comment.idOffer)
                    return `Su comentario "${this.truncateText(comment.content)}" de la oferta ${offer.title} tuvo una respuesta.`
                }
                return null
            case NotificationType.OFFER_COMMENT:
                if(data.referenceType === EntityType.OFFER){
                    const offer = referenceData as OfferDB
                    return `Hay un nuevo comentario en su oferta con titulo ${offer.title}`
                }
                return null
        }
    }

    private truncateText(text: string, maxLength: number = 50): string {
        if (text.length <= maxLength) return text;

        return `${text.slice(0, maxLength).trim()}...`;
    }
}

type ReferenceResult = UserDB | CompanyDB | OfferDB | CommentDB