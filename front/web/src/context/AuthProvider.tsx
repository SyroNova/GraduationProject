import { createContext, useEffect, useState } from "react";
import axios from "../api/axios";
import { isAxiosError } from "axios";

type AuthType = {
    accessToken: string;
    id: string;
    role: string;
    resumeId: string | null;
}

type AuthContextType = {
    auth: AuthType | null;
    setAuth: React.Dispatch<React.SetStateAction<AuthType | null>>;
    logout: () => void;
    isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | null> (null);

export const AuthProvider = ({ children }: {children: React.ReactNode}) => {
    const [auth, setAuth] = useState<AuthType | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const logout = async () => {
        try {
            await axios.delete('/auth/logout')
        } catch (error) {
            if(isAxiosError(error)){
                console.log(error.response?.data)
            }
        } finally{
            setAuth(null);
        }
    }

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                const response = await axios.post(
                    "/auth/refresh",
                    {},
                    { withCredentials: true }
                );

                setAuth({
                    accessToken: response.data.accessToken,
                    id: response.data.id,
                    role: response.data.role,
                    resumeId: response.data.idResume
                });
            } catch {
                setAuth(null);
            } finally {
                setIsLoading(false);
            }
        };

        initializeAuth();
    }, []);

    useEffect(() => {
        const requestInterceptor = axios.interceptors.request.use(
            (config) => {
                if(auth?.accessToken){
                    config.headers.Authorization = `Bearer ${auth.accessToken}`
                }

                return config
            }
        )

        return () => {
            axios.interceptors.request.eject(requestInterceptor);
        }
    }, [auth?.accessToken])

    useEffect(() => {
        const responseInterceptor = axios.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;

                if (
                    error.response?.status === 401 &&
                    !originalRequest._retry &&
                    originalRequest.url !== "/auth/refresh"
                ) {
                    originalRequest._retry = true;

                    try {
                        const response = await axios.post(
                            "/auth/refresh",
                            {},
                            { withCredentials: true }
                        );

                        const newAuth: AuthType = {
                            accessToken: response.data.accessToken,
                            id: response.data.id,
                            role: response.data.role,
                            resumeId: response.data.idResume
                        }

                        setAuth(newAuth);

                        originalRequest.headers.Authorization =
                            `Bearer ${newAuth.accessToken}`;

                        return axios(originalRequest);
                    } catch {
                        logout();
                    }
                }

                throw error;
            }
        );

        return () => {
            axios.interceptors.response.eject(responseInterceptor);
        };
    }, []);

    return (
        <AuthContext.Provider value={{ auth, setAuth, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext;