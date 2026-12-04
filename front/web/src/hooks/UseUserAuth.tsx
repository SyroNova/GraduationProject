import UseRequiredAuth from "./UseRequiredAuth"

const UseUserAuth = () => {
    const auth = UseRequiredAuth()

    if (auth.role !== "USER") {
        throw new Error("Invalid user role")
    }

    return auth
}

export default UseUserAuth