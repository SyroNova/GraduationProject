export default interface User{
    idUser: number;
    email?: string;
    name: string;
    document: string;
    documentType: string;
    phone: string;
    birthDate?: string;
    actualCity?: string;
    gender?: string;
    role: string;
}

export interface UserWithResume extends User{
    idResume: number
}