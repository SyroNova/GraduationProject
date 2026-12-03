import { ReporterType } from "../types/ReporterType.js"
import { EntityType } from "../../../shared/EntityType.js"

export default interface CreateReportDTO{
    reporterType: ReporterType
    reporterId: number
    targetType: EntityType
    targetId: number
    reason: string
}