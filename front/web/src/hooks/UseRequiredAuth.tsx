import UseAuth from "./UseAuth"

const UseRequiredAuth = () => {
    const { auth } = UseAuth()

    if(!auth){
        throw new Error("Authentication required")
    }

    return auth
}

export default UseRequiredAuth