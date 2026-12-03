import UserModel from "../users/models/UserModel.js";
import TokenService from "../../shared/TokenService.js";
import { LoginUserDTO } from "./dto/LoginUserDTO.js";
import bcrypt from "bcrypt";
import { LoginUserResponseDTO } from "./dto/LoginUserResponseDTO.js";
import SessionModel from "./model/SessionModel.js";
import { RefreshDTO } from "./dto/RefreshDTO.js";
import { Session } from "./types/Session.js";
import SmsModel from "./model/SmsModel.js";
import { ChangePasswordDTO } from "./dto/ChangePasswordDTO.js";
import LoginCompanyDTO from "./dto/LoginCompanyDTO.js";
import { LoginCompanyResponseDTO } from "./dto/LoginCompanyResponseDTO.js";
import CompanyModel from "../companies/model/CompanyModel.js";
import HttpError from "../../shared/HttpError.js";

export default class AuthService{

    constructor(
        private readonly tokenService: TokenService,
        private readonly userModel: UserModel,
        private readonly sessionModel: SessionModel,
        private readonly smsModel: SmsModel,
        private readonly companyModel: CompanyModel
    ) {}

    public async loginUser(loginDTO: LoginUserDTO){
        const userDB = await this.userModel.findByDocument(loginDTO.document);

        if(!userDB){
            throw new Error('User not found');
        }

        const user: LoginUserResponseDTO = {
            idUser: userDB.idUser,
            passwordHash: userDB.passwordHash,
            role: userDB.role as string
        }

        const isMatch = await this.verifyPassword(loginDTO.password, user.passwordHash);

        if(!isMatch){
            throw new Error('Invalid credentials');
        }

        const isVerified = Boolean(userDB.isVerified)

        if(!isVerified){
            throw new HttpError("No esta verificado", 403)
        }

        const accessToken = this.tokenService.generateAccessToken({ id: user.idUser, role: user.role });

        const refreshToken = this.tokenService.generateRefreshToken();

        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + 7);

        await this.tokenService.saveRefreshToken({ id: user.idUser, refreshToken: refreshToken, createdAt: new Date(), expiresAt: expiresAt, role: user.role, idResume: userDB.idResume })

        return { accessToken, refreshToken, role: user.role, idUser: user.idUser };

    }
    
    public async loginCompany(loginDTO: LoginCompanyDTO){
        const companyDB = await this.companyModel.getByNit(loginDTO.NIT);

        if(!companyDB){
            throw new Error('Company not found');
        }

        const company: LoginCompanyResponseDTO = {
            idCompany: companyDB.idCompany,
            passwordHash: companyDB.passwordHash,
            role: companyDB.role as string
        }

        const isMatch = await this.verifyPassword(loginDTO.password, company.passwordHash);

        if(!isMatch){
            throw new Error('Invalid credentials');
        }

        const accessToken = this.tokenService.generateAccessToken({ id: company.idCompany, role: company.role });

        const refreshToken = this.tokenService.generateRefreshToken();

        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + 7);

        await this.tokenService.saveRefreshToken({ id: company.idCompany, refreshToken: refreshToken, createdAt: new Date(), expiresAt: expiresAt, role: company.role })

        return { accessToken, refreshToken, role: company.role, idCompany: company.idCompany };

    }

    public async logout(id: number, role: string){
        const response = await this.sessionModel.logout(id, role)

        if(response.affectedRows === 0){
            throw new HttpError("Couldn't logout of the session", 400)
        }

        return {
            message: "Logout succesfully",
            data: "Se ha salido de la sesion"
        }
    }

    public async refreshToken(refresh: RefreshDTO){
        const response: Session | null = await this.sessionModel.getByRefreshToken(refresh);

        if(!response){
            throw new Error('Refresh token expired')
        }

        const accessToken = this.tokenService.generateAccessToken({ id: response.id, role: response.role })

        return { accessToken, id: response.id, role: response.role, idResume: response.idResume };
    }

    public async sendCode(document: string): Promise<string> {
        const code = this.generateCode();

        const user = await this.userModel.findByDocument(document);

        if(!user){
            throw new Error("User not found");
        }


        const result = await this.smsModel.sendCode(user.phone, code);

        if(result.affectedRows === 0){
            throw new Error("Error creating the sms code")
        }

        return code;
    }

    public async verifyCode(document: string, code: string){
        const user = await this.userModel.findByDocument(document);

        if(!user){
            throw new Error("User not found");
        }

        const result = await this.smsModel.getSms(user.phone, code);

        if(!result){
            throw new Error("Invalid phone");
        }

        if(result.attempts >= 3){
            await this.smsModel.deleteSms(result.idSms)
            throw new Error("Too many attempts")
        }

        if(new Date(result.expiresAt) < new Date()){
            await this.smsModel.deleteSms(result.idSms)
            throw new Error("Code expired")
        }

        if(result.code != code){
            await this.smsModel.increaseAttempts(result.idSms)
            throw new Error("Invalid code")
        }

        await this.smsModel.deleteSms(result.idSms)

        await this.userModel.verifyUser(user.idUser)

        return true;
    }

    public async changePassword(changePasswordDTO: ChangePasswordDTO){
        const user = await this.userModel.findByDocument(changePasswordDTO.document);

        if(!user){
            throw new Error("User not found");
        }

        const result = await this.userModel.updatePassword(user.document.toString(), changePasswordDTO.newPassword);

        if(!result){
            throw new Error("Server error")
        }

        return result;
    }

    private async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
        const validPassword = await bcrypt.compare(password, hashedPassword);
        return validPassword;
    }

    private generateCode(): string{
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

}