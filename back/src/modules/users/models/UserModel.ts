import { RegisterUserDTO } from "../dto/RegisterUserDTO.js";
import pool from "../../../config/Database.js";
import UserDB, { UserWithResumeDB } from "../types/UserDB.js";
import { ResultSetHeader } from "mysql2";
import RoleDB from "../../../shared/RoleDB.js";
import { Pool, PoolConnection } from "mysql2/promise";

export default class UserModel{

    constructor(
        private readonly db: Pool | PoolConnection = pool
    ) {}

    public async create(user: RegisterUserDTO) {
        
        const query = `
            INSERT INTO user (document, documentType, name, phone, passwordHash, idRole)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        const values = [user.document, user.documentType, user.name, user.phone, user.password, user.role];
        const [result] = await this.db.execute<ResultSetHeader>(query, values);

        return result;
    }

    public async findById(id: number) {
        const query = `
            SELECT 
                u.idUser,
                u.name,
                u.document,
                u.documentType,
                u.passwordHash,
                u.phone,
                u.email,
                u.birthDate,
                u.actualCity,
                u.gender,
                r.name role
            FROM user u
            INNER JOIN role r on r.idRole = u.idRole
            WHERE u.idUser = ?
        `;
        const [result] = await this.db.execute<UserDB[]>(query, [id]);

        return result[0] ?? null;
    }

    public async findByDocument(document: string) {
        const query = `
            SELECT 
                u.idUser,
                u.name,
                u.document,
                u.documentType,
                u.passwordHash,
                u.phone,
                u.isVerified,
                r.name role,
                re.idResume
            FROM user u
            INNER JOIN role r on r.idRole = u.idRole
            INNER JOIN resume re on re.idUser = u.idUser
            WHERE u.document = ?
        `;
        const [result] = await this.db.execute<UserWithResumeDB[]>(query, [document]);

        return result[0] ?? null;
    }

    public async updatePassword(document: string, newPasswordHash: string){
        const query = `
            UPDATE 
                USER
            SET passwordHash = ?
            WHERE document = ?
        `;
        const [result] = await this.db.execute<ResultSetHeader>(query, [newPasswordHash, document]);

        return result.affectedRows > 0;
    }

    public async getRole(role: number){
        const query = `
            SELECT name 
            FROM role
            WHERE idRole = ?
        `

        const [result] = await this.db.execute<RoleDB[]>(query, [role])

        return result[0] ?? null;
    }

    public async update(setClause: string, values: string[]){
        const query = `
            UPDATE user
            SET ${setClause}
            WHERE idUser = ?
        `

        const [result] = await this.db.execute<ResultSetHeader>(query, values)

        return result;
    }

    public async getAll(){
        const query = `
            SELECT 
                u.idUser,
                u.name,
                u.document,
                u.documentType,
                u.passwordHash,
                u.phone,
                u.email,
                u.birthDate,
                u.actualCity,
                u.gender,
                r.name role,
                re.idResume
            FROM user u
            INNER JOIN role r on r.idRole = u.idRole
            INNER JOIN resume re on re.idUser = u.idUser
        `

        const [result] = await this.db.execute<UserWithResumeDB[]>(query)

        return result
    }

    public async verifyUser(idUser: number){
        const query = `
            UPDATE user
            SET isVerified = ?
            WHERE idUser = ?
        `

        const [result] = await this.db.execute<ResultSetHeader>(query, [1, idUser])

        return result
    }
}
