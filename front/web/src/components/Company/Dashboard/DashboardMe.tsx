import { isAxiosError } from "axios"
import { useEffect, useState } from "react"
import axios from "../../../api/axios"
import type Company from "../../../types/Company"
import type BackResponse from "../../../types/BackResponse"
import { Col, Row, Image, Spinner } from "react-bootstrap"
import logo from "../../../assets/Logo.png";
import UseRequiredAuth from "../../../hooks/UseRequiredAuth"

export default function DasboardMe(){

    const auth = UseRequiredAuth()

    const [me, setMe] = useState<Company | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    
    useEffect(() => {
        const fetchMe = async () => {
            try {
                setIsLoading(true)

                const response = await axios.get<BackResponse<Company>>(`/company/get/id/${auth.id}`)

                setMe(response.data.data)
            } catch (error) {
                if(isAxiosError(error)){
                    console.log(error.response?.data)
                }
            } finally{
                setIsLoading(false)
            }
        }

        void fetchMe()
    }, [auth.id])


    return(
        <>
            {isLoading ? 
                <Spinner className="justify-content-center align-self-center m-5" animation="border" role="status" variant="secondary">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
                :
                <>
                    <div>
                        <Row>
                            <Col sm={2}>
                                <Image src={logo} roundedCircle fluid alt="Foto de perfil"/>
                            </Col>
                            <Col className="mt-3">
                                <Row>
                                    <h1 style={{color: "var(--color-text-primary)"}}>{me?.name}</h1>
                                </Row>
                                <Row className="d-flex text-muted">
                                    <p>{me?.location}</p>
                                </Row>
                            </Col>
                        </Row>
                    </div>
                    <hr />  
                </>  
            }
            
        </>
    )
}