import { RowDataPacket } from "mysql2";
import { NotificationType } from "./NotificationType.js";
import { RecipientType } from "./RecipientType.js";
import { EntityType } from "../../../shared/EntityType.js";

export default interface NotificationDB extends RowDataPacket{
    idNotification: number
    recipientId: number
    recipientType: RecipientType
    type: NotificationType
    referenceId: number
    referenceType: EntityType
    message: string
}