import { Router } from "express";
import InterfaceRouter from "../../shared/InterfaceRouter.js";
import UserController from "./UserController.js";
import { validateFile, validateRequestBody, validateRequestParams, validateUpdateRequest } from "../../middlewares/ValidateMiddleware.js";
import { upload } from "../../middlewares/MulterMIddleware.js";
import { authMiddleware } from "../../middlewares/AuthMiddleware.js";

export default class UserRouter implements InterfaceRouter{
    public router: Router;
    public path: string;

    constructor(private readonly userController: UserController){
        this.router = Router();
        this.path = '/users';
        this.routes();
    }

    private routes(): void{
        this.router.post(
            '/register',
            validateRequestBody(['document', 'documentType', 'name', 'phone', 'password', 'role']),
            this.userController.register.bind(this.userController)
        );

        this.router.get(
            '/get/document/:document',
            authMiddleware,
            validateRequestParams(['document']),
            this.userController.getByDocument.bind(this.userController)
        )

        this.router.get(
            '/get/id/:idUser',
            authMiddleware,
            validateRequestParams(['idUser']),
            this.userController.getById.bind(this.userController)
        )

        this.router.patch(
            '/change-password',
            authMiddleware,
            validateRequestBody(['document', 'currentPassword', 'newPassword']),
            this.userController.changePassword.bind(this.userController)
        )

        this.router.patch(
            '/patch/:id',
            authMiddleware,
            validateUpdateRequest(['email', 'name', 'phone', 'birthDate', 'actualCity', 'gender', 'document', 'documentType']),
            this.userController.update.bind(this.userController)
        )

        this.router.post(
            '/favorite/:idOffer',
            authMiddleware,
            validateRequestParams(['idOffer']),
            this.userController.addFavoriteOffer.bind(this.userController)
        )

        this.router.get(
            '/favorites',
            authMiddleware,
            this.userController.getFavorites.bind(this.userController)
        )

        this.router.delete(
            '/favorite/:idOffer',
            authMiddleware,
            validateRequestParams(['idOffer']),
            this.userController.deleteFavoriteOffer.bind(this.userController)
        )

        this.router.patch(
            '/reset-password',
            validateRequestBody(['document', 'newPassword']),
            this.userController.resetPassword.bind(this.userController)
        )

        this.router.put(
            '/image',
            authMiddleware,
            upload.single('image'),
            validateFile(),
            this.userController.setImage.bind(this.userController)
        )

        this.router.get(
            '/get/image',
            authMiddleware,
            this.userController.getImage.bind(this.userController)
        )

        this.router.get(
            '/get/all',
            authMiddleware,
            this.userController.getAll.bind(this.userController)
        )
    }
}