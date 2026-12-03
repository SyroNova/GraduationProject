import { Router } from "express";
import InterfaceRouter from "../../shared/InterfaceRouter.js";
import CompanyController from "./CompanyController.js";
import { validateRequestBody, validateRequestParams } from "../../middlewares/ValidateMiddleware.js";
import { authMiddleware } from "../../middlewares/AuthMiddleware.js";

export default class CompanyRouter implements InterfaceRouter{
    public router: Router;
    public path: string;
    
    constructor(private readonly companyController: CompanyController){
        this.router = Router();
        this.path = '/company';
        this.router.use(authMiddleware)
        this.routes();
    }

    private routes(){
        this.router.post(
            '/register',
            validateRequestBody(['NIT', 'name', 'password', 'location', 'description', 'role']),
            this.companyController.register.bind(this.companyController)
        )

        this.router.get(
            '/get/id/:id',
            validateRequestParams(['id']),
            this.companyController.getCompany.bind(this.companyController)
        )

        this.router.get(
            '/get/nit/:nit',
            validateRequestParams(['nit']),
            this.companyController.getByNit.bind(this.companyController)
        )
    }
}