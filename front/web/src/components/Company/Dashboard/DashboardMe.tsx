import { isAxiosError } from "axios"
import { useEffect, useState } from "react"
import axios from "../../../api/axios"
import type Company from "../../../types/Company"
import type BackResponse from "../../../types/BackResponse"
import UseAuth from "../../../hooks/UseAuth"

export default function DasboardMe(){

    const { auth } = UseAuth()

    const [me, setMe] = useState<Company | null>(null)
    
    useEffect(() => {
        const fetchMe = async () => {
            try {
                const response = await axios.get<BackResponse<Company>>(`/company/get/id/${auth?.id ?? 1}`)

                console.log(response.data)

                setMe(response.data.data)
            } catch (error) {
                if(isAxiosError(error)){
                    console.log(error.response?.data)
                }
            }
        }

        void fetchMe()
    }, [auth?.id])


    return(
        <>
            <div>
                {me?.name}
            </div>
            <hr />
        </>
    )
}