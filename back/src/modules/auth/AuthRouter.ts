import { Router } from "express";
import InterfaceRouter from "../../shared/InterfaceRouter.js";
import { validateRequestBody } from "../../middlewares/ValidateMiddleware.js";
import AuthController from "./AuthController.js";
import { authMiddleware } from "../../middlewares/AuthMiddleware.js";

export default class AuthRouter implements InterfaceRouter{
    public router: Router;
    public path: string;

    constructor(private readonly authController: AuthController){
        this.router = Router();
        this.path = '/auth';
        this.routes();
    }

    private routes(): void{
        this.router.post(
            '/login/user',
            validateRequestBody(['document', 'password']),
            this.authController.loginUser.bind(this.authController)
        );

        this.router.post(
            '/login/company',
            validateRequestBody(['NIT', 'password']),
            this.authController.loginCompany.bind(this.authController)
        )

        this.router.delete(
            '/logout',
            authMiddleware,
            this.authController.logout.bind(this.authController)
        )

        this.router.post(
            '/refresh',
            authMiddleware,
            this.authController.refresh.bind(this.authController)
        );

        this.router.post(
            '/send-code',
            validateRequestBody(['document']),
            this.authController.sendCode.bind(this.authController)
        );

        this.router.post(
            '/verify-code',
            validateRequestBody(['document', 'code']),
            this.authController.verifyCode.bind(this.authController)
        )

        this.router.patch(
            '/change-password',
            validateRequestBody(['document', 'newPassword']),
            this.authController.changePassword.bind(this.authController)
        )
    }
}