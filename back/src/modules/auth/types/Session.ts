import { RowDataPacket } from "mysql2";

export interface Session extends RowDataPacket{
    idSession: number;
    id: number;
    refreshToken: string;
    createdAt: Date;
    expiresAt: Date;
    role: string;
    idResume: number
}