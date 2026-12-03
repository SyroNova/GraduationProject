import { Navigate, Outlet } from "react-router-dom"
import UseAuth from "../hooks/UseAuth"

type ProtectedRouteProps = {
    allowedRoles?: string[]
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
    const { auth, isLoading } = UseAuth()

    if(isLoading){
        return (<div>Cargando...</div>)
    }

    if(!auth){
        return (<Navigate to="/enter" replace />)
    }

    if(allowedRoles && !allowedRoles.includes(auth.role)){
        console.log("Role not allowed")
        return (<Navigate to='/' replace />)
    }

    console.log("Access granted")

    return <Outlet />
}

export default ProtectedRoute