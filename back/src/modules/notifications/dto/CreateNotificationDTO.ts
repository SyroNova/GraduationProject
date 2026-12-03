import { EntityType } from "../../../shared/EntityType.js"
import { NotificationType } from "../types/NotificationType.js"
import { RecipientType } from "../types/RecipientType.js"

export default interface CreateNotificationDTO{
    recipientId: number
    recipientType: RecipientType
    type: NotificationType
    referenceId: number
    referenceType: EntityType
    message: string
}