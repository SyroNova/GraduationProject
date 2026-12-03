import { RowDataPacket } from "mysql2";
import { DocumentType } from "./DocumentType.js";
import RoleDB from "../../../shared/RoleDB.js";

export default interface UserDB extends RowDataPacket{
    idUser: number;
    email?: string;
    name: string;
    document: string;
    documentType: DocumentType;
    passwordHash: string;
    phone: string;
    birthDate?: Date;
    actualCity?: string;
    gender?: string;
    isVerified: number;
    role: RoleDB | string;
}

export interface UserWithResumeDB extends UserDB{
    idResume: number
}

