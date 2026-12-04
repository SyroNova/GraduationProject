import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "../api/axios";
import { isAxiosError } from "axios";

type AuthType = {
    accessToken: string;
    id: string;
} & (
    | {
        role: "USER"
        resumeId: string
    }
    | {
        role: "COMPANY"
        resumeId: null
    }
)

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
    const refreshPromise = useRef<Promise<AuthType> | null>(null)

    const refreshAuth = useCallback(() => {
        refreshPromise.current ??= axios.post(
                '/auth/refresh',
                {},
                { withCredentials: true}
            ).then(response => ({
                accessToken: response.data.accessToken,
                id: response.data.id,
                role: response.data.role,
                resumeId: response.data.idResume
            })).finally(() => {
                refreshPromise.current = null
            });
        return refreshPromise.current
    }, [])

    const logout = useCallback(async () => {
        localStorage.setItem('loggedOut', 'true')
        try {
            await axios.delete('/auth/logout')
        } catch (error) {
            if(isAxiosError(error)){
                console.log(error.response?.data)
            }
        } finally{
            setAuth(null);
        }
    }, []) 

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                setIsLoading(true)

                const newAuth: AuthType = await refreshAuth();

                if(localStorage.getItem('loggedOut') === 'true'){
                    throw new Error("User logged out")
                }

                setAuth(newAuth);
            } catch {
                setAuth(null);
            } finally {
                setIsLoading(false);
            }
        };

        void initializeAuth();
    }, [refreshAuth]);

    useEffect(() => {
        const requestInterceptor = axios.interceptors.request.use(
            (config) => {
                if(auth?.accessToken && !config.headers.Authorization){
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

                const excludeRoutes = [
                    "/auth/refresh",
                    "/auth/logout",
                    "/auth/login"
                ]

                if (
                    error.response?.status === 401 &&
                    originalRequest &&
                    !originalRequest._retry &&
                    !excludeRoutes.includes(originalRequest.url) &&
                    localStorage.getItem('loggedOut') !== 'true'
                ) {
                    originalRequest._retry = true;

                    try {
                        const newAuth: AuthType = await refreshAuth();

                        if(localStorage.getItem('loggedOut') === 'true'){
                            throw error
                        }

                        setAuth(newAuth);

                        originalRequest.headers.Authorization =
                            `Bearer ${newAuth.accessToken}`;

                        return axios(originalRequest);
                    } catch {
                        if(localStorage.getItem('loggedOut') !== 'true'){
                            await logout();
                        }
                    }
                }

                throw error;
            }
        );

        return () => {
            axios.interceptors.response.eject(responseInterceptor);
        };
    }, [logout, refreshAuth]);

    const value = useMemo(() => ({
        auth,
        setAuth,
        logout,
        isLoading
    }), [auth, logout, isLoading])

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext;