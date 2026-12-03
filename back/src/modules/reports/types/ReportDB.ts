import { RowDataPacket } from "mysql2"
import { EntityType } from "../../../shared/EntityType.js"
import { ReporterType } from "./ReporterType.js"

export default interface ReportDB extends RowDataPacket{
    idReport: number
    reporterType: ReporterType
    reporterId: number
    targetType: EntityType
    targetId: number
    reason: string
    status: string
    createdAt: Date
    priority: string
    userName?: string
    companyName?: string
    targetOfferTitle?: string
    targetCommentContent?: string
    targetUserName?: string
    targetCompanyName?: string
}