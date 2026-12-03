import CompanyModel from "../companies/model/CompanyModel.js";
import UserModel from "../users/models/UserModel.js";
import CreateReportDTO from "./dto/CreateReportDTO.js";
import ReportModel from "./model/ReportModel.js";
import CommentModel from "../comments/model/CommentModel.js";
import OfferModel from "../offers/models/OfferModel.js";
import { ReporterType } from "./types/ReporterType.js";
import { EntityType } from "../../shared/EntityType.js";
import HttpError from "../../shared/HttpError.js";
import TransactionManager from "../../shared/TransactionManager.js";
import CreateNotificationDTO from "../notifications/dto/CreateNotificationDTO.js";
import { NotificationType } from "../notifications/types/NotificationType.js";
import { RecipientType } from "../notifications/types/RecipientType.js";
import NotificationModel from "../notifications/model/NotificationModel.js";

export default class ReportService{
    constructor(
        private readonly reportModel: ReportModel,
        private readonly userModel: UserModel,
        private readonly companyModel: CompanyModel,
        private readonly commentModel: CommentModel,
        private readonly offerModel: OfferModel,
        private readonly transactionManager: TransactionManager
    ){}

    public async createReport(data: CreateReportDTO){
        const checkReporter = await this.validateReporter(data.reporterType, data.reporterId)

        const checkTarget = await this.validateTarget(data.targetType, data.targetId)

        if(!checkReporter){
            throw new HttpError("The reporter was not found on the database", 401)
        }

        if(!checkTarget){
            throw new HttpError("The target was not found on the database", 401)
        }

        const payload = await this.getPayload(data)

        return this.transactionManager.execute(
            async (conn) => {
                const reportModel = new ReportModel(conn)
                const notiModel = new NotificationModel(conn)

                const result = await reportModel.createReport(data)

                if(result.affectedRows === 0){
                    throw new HttpError("The report could not be created", 500)
                }

                const resultNoti = await notiModel.createNotification(payload)

                if(resultNoti.affectedRows === 0){
                    throw new HttpError("The notification could not be created", 500)
                }
                
                return {
                    message: "Report created successfully",
                    data: result.insertId
                }
            }
        )
    }

    public async getReport(reportId: number){
        const result = await this.reportModel.getReportById(reportId)

        if(!result){
            throw new HttpError("The report was not found", 404)
        }

        return {
            message: "Report retrieved successfully",
            report: result
        }
    }

    private async validateTarget(
        targetType: EntityType,
        targetId: number
    ){
        switch (targetType) {
            case EntityType.USER:
                return !!(await this.userModel.findById(targetId))
            
            case EntityType.COMPANY:
                return !!(await this.companyModel.getById(targetId))
            
            case EntityType.OFFER:
                return !!(await this.offerModel.getById(targetId))
            case EntityType.COMMENT:
                return !!(await this.commentModel.getById(targetId))
        }
    }

    private async validateReporter(
        reporterType: ReporterType,
        reporterId: number
    ){
        switch (reporterType) {
            case ReporterType.USER:
                return !!(await this.userModel.findById(reporterId))
            
            case ReporterType.COMPANY:
                return !!(await this.companyModel.getById(reporterId))
            
        }
    }

    private getNotificationType(type: EntityType){
        if(type === EntityType.COMMENT){
            return NotificationType.COMMENT_REPORTED
        } else if(type === EntityType.COMPANY){
            return NotificationType.COMPANY_REPORTED
        } else{
            return NotificationType.OFFER_REPORTED
        } 
    }

    private async getPayload(data: CreateReportDTO):Promise<CreateNotificationDTO>{
        let recipientId = data.targetId
        let recipientType: RecipientType;
        let message: string;

        switch (data.targetType) {
            case EntityType.OFFER: {
                const offer = await this.offerModel.getById(data.targetId);
                recipientId = offer.idCompany;
                recipientType = RecipientType.COMPANY;
                message = `Su oferta con titulo ${offer.title} fue reportada por ${data.reporterType === ReporterType.COMPANY ? "una compañia" : "un usuario"}`
                break;
            }

            case EntityType.COMPANY:
                recipientId = data.targetId;
                recipientType = RecipientType.COMPANY;
                message = `Usted fue reportado por un usuario`
                break;

            case EntityType.USER:
                recipientId = data.targetId;
                recipientType = RecipientType.USER;
                message = `Usted fue reportado por ${data.reporterType === ReporterType.COMPANY ? "una compañia" : "un usuario"}`
                break;

            case EntityType.COMMENT: {
                const comment = await this.commentModel.getById(data.targetId);
                const offer = await this.offerModel.getById(comment.idOffer)

                if (comment.idUser) {
                    recipientId = comment.idUser;
                    recipientType = RecipientType.USER;
                    message = `Su comentario ${this.truncateText(comment.content)} de la oferta ${offer.title} 
                        fue reportado por ${data.reporterType === ReporterType.COMPANY ? "una compañia" : "un usuario"}
                    `
                } else {
                    recipientId = comment.idCompany;
                    recipientType = RecipientType.COMPANY;
                    message = `Su comentario ${this.truncateText(comment.content)} de la oferta ${offer.title} 
                        fue reportado por ${data.reporterType === ReporterType.COMPANY ? "una compañia" : "un usuario"}
                    `
                }
                break;
            }
        }

        return {
            recipientId,
            recipientType,
            referenceId: data.targetId,
            referenceType: data.targetType,
            message,
            type: this.getNotificationType(data.targetType),
        }
    }

    private truncateText(text: string, maxLength: number = 50): string {
        if (text.length <= maxLength) return text;

        return `${text.slice(0, maxLength).trim()}...`;
    }

}