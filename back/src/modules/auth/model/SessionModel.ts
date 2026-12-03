import { ResultSetHeader } from "mysql2";
import pool from "../../../config/Database.js";
import { SessionDTO } from "../dto/SessionDTO.js";
import { RefreshDTO } from "../dto/RefreshDTO.js";
import { Session } from "../types/Session.js";
import { Pool, PoolConnection } from "mysql2/promise";

export default class SessionModel{

    constructor(
        private readonly db: Pool | PoolConnection = pool
    ) {}

    public async create(session: SessionDTO) {

        const query = `
            INSERT INTO session (id, refreshToken, createdAt, expiresAt, role, idResume)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const values = [
            session.id, 
            session.refreshToken, 
            session.createdAt, 
            session.expiresAt, 
            session.role, 
            session.idResume ?? null
        ];

        const [result] = await this.db.execute<ResultSetHeader>(query, values);
        
        return result;
    }

    public async getByRefreshToken(refresh: RefreshDTO){

        const query = `
            SELECT *
            FROM session
            WHERE refreshToken = ?
            AND expiresAt > UTC_TIMESTAMP()
        `
        const [result] = await this.db.execute<Session[]>(query, [refresh.refreshToken]);

        return result[0] ?? null;
    }

    public async logout(id: number, role: string){
        const query = `
            DELETE FROM session
            WHERE id = ?
                AND role = ?
        `

        const [result] = await this.db.execute<ResultSetHeader>(query, [id, role])

        return result
    }
}