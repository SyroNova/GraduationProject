import { NextFunction, Request, Response } from "express";
import UserService from "./UserService.js";
import UpdateUserDTO from "./dto/UpdateUserDTO.js";
import HttpError from "../../shared/HttpError.js";
import AuditConnection from "../../shared/AuditConnection.js";
import { AuthRequest } from "../../middlewares/AuthMiddleware.js";
import AuditContextConstructor from "../../shared/AuditContextConstructor.js";
import SetImageDTO from "./dto/SetImageDTO.js";

export default class UserController {

    constructor(private readonly userService: UserService) {}

    public async register(
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const { document, documentType, name, phone, password, role } = req.body;

            const auditContext = AuditContextConstructor.get(req)

            const response = await this.userService.register({
                document,
                documentType,
                name,
                phone,
                password,
                role
            }, auditContext);

            res.status(201)
                .cookie("refreshToken", response.refreshToken, {httpOnly: true, secure: true, sameSite: true})
                .json({ 
                    accessToken: response.accessToken, 
                    role: response.role, 
                    idUser: response.idUser, 
                    idResume: response.idResume 
                });
        } catch (error) {
            if(error instanceof Error && 'code' in error && error.code === "ER_DUP_ENTRY"){
                throw new HttpError("El usuario ya se encuentra registrado", 409)
            }
            next(error);
        }
    }

    public async getByDocument(
        req: Request,
        res: Response,
        next: NextFunction
    ){
        try {
            const document = req.params.document as string
    
            const result = await this.userService.getByDocument(document)
    
            return res.status(200).json(result)
        } catch (error) {
            next(error)
        }
    }

    public async getById(
        req: Request,
        res: Response,
        next: NextFunction
    ){
        try {
            const idUser = Number(req.params.idUser)

            if(Number.isNaN(idUser)){
                throw new HttpError("Invalid idUser", 400)
            }
    
            const result = await this.userService.getById(idUser)
    
            return res.status(200).json(result)
        } catch (error) {
            next(error)
        }
    }

    public async changePassword(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        const conn = await AuditConnection.get(req)
        try {
            const { document, currentPassword, newPassword } = req.body;

            const response = await this.userService.changePassword({ document, currentPassword, newPassword }, conn);

            res.status(200).json({ message: response })
        } catch (error) {
            next(error);
        } finally{
            conn.release()
        }
    }

    public async update(
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ){
        try {
            const data: UpdateUserDTO = req.body

            const id = Number(req.params.id)

            if(Number.isNaN(id)){
                throw new HttpError("Id invalido", 400)
            }

            const auditContext = AuditContextConstructor.get(req)

            const response = await this.userService.update(
                id, 
                data,
                auditContext
            )

            return res.status(200).json(response)
        } catch (error) {
            next(error)
        }
    }

    public async addFavoriteOffer(
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ){
        try {
            const idUser = req.user?.id ?? 5 //TODO: REMEMBER TO REMOVE THE DEFAULT VALUE WHEN THE AUTHENTICATION IS IMPLEMENTED

            const idOffer = Number(req.params.idOffer)

            if(Number.isNaN(idOffer)){
                throw new HttpError("Invalid idOffer", 400)
            }

            if(!idUser){
                throw new HttpError("Invalid user", 400)
            }

            const response = await this.userService.addFavoriteOffer(idUser, idOffer)

            res.status(200).json(response)
        } catch (error: any) {
            next(error)
        }
    }

    public async getFavorites(
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ) {
        try {
            const idUser = req.user?.id ?? 5 //TODO: REMEMBER TO REMOVE THE DEFAULT VALUE WHEN THE AUTHENTICATION IS IMPLEMENTED
            const page = Number(req.query.page)
            const limit = Number(req.query.limit)
    
            if(Number.isNaN(page) || page === 0){
                throw new HttpError("Page invalid", 400)
            }
    
            if(Number.isNaN(limit)){
                throw new HttpError("Limit invalid", 400)
            }
    
            const response = await this.userService.getFavorites(page, limit, idUser);
    
            return res.status(200).json(response)
        } catch (error) {
            next(error)
        }
    }
    

    public async deleteFavoriteOffer(
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ){
        try {
            const idUser = req.user?.id ?? 5 //TODO: REMEMBER TO REMOVE THE DEFAULT VALUE WHEN THE AUTHENTICATION IS IMPLEMENTED

            const idOffer = Number(req.params.idOffer)

            if(Number.isNaN(idOffer)){
                throw new HttpError("Invalid idOffer", 400)
            }

            if(!idUser){
                throw new HttpError("Invalid user", 400)
            }

            const response = await this.userService.deleteFavoriteOffer(idUser, idOffer)

            res.status(200).json(response)
        } catch (error: any) {
            next(error)
        }
    }

    public async resetPassword(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        const conn = await AuditConnection.get(req)
        try {
            const { document, newPassword } = req.body;

            const response = await this.userService.resetPassword(document, newPassword, conn);

            res.status(200).json({ message: response })
        } catch (error) {
            next(error);
        } finally{
            conn.release()
        }
    }

    public async setImage(
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ){
        try {
            const idUser = req.user?.id ?? 5 //TODO:RECORDAR QUITAR
            const file = req.file as Express.Multer.File

            const data: SetImageDTO = {
                idUser,
                image: {
                    imageData: file.buffer,
                    mimeType: file.mimetype
                }
            }

            const response = await this.userService.setImage(data)

            res.status(200).json(response)
        } catch (error) {
            next(error)
        }
    }

    public async getImage(
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ){
        try {
            const idUser = req.user?.id ?? 5 //TODO:RECORDAR QUITAR

            const response = await this.userService.getImage(idUser)

            res.status(200).json(response)
        } catch (error) {
            next(error)
        }
    }

    public async getAll(
        _req: AuthRequest,
        res: Response,
        next: NextFunction
    ){
        try {
            const response = await this.userService.getAll()

            res.status(200).json(response)
        } catch (error) {
            next(error)
        }
    }
}