import { isAxiosError } from "axios"
import { useEffect, useState } from "react"
import axios from "../../../api/axios"
import { Col, Row, Spinner } from "react-bootstrap"
import CandidateCard from "./components/CandidateCard"
import type BackResponse from "../../../types/BackResponse"
import type { UserWithResume } from "../../../types/User"

export default function DashboardCandidates(){
    const [loading, setLoading] = useState(true)
    const [candidates, setCandidates] = useState<UserWithResume[] | null>(null)

    useEffect(() => {
        const fetchCandidates = async () => {
            try {
                setLoading(true)
                const response = await axios.get<BackResponse<UserWithResume[]>>('/users/get/all')

                setCandidates(response.data.data)
            } catch (error) {
                if(isAxiosError(error)){
                    console.log(error.response?.data)
                }
            } finally{
                setLoading(false)
            }
        }

        void fetchCandidates()
    }, [])
    
    return (
        <>
            <div className="d-flex flex-column align-items-center mt-2">
                <h2 style={{color: "var(--color-text-primary)"}}>Candidatos</h2>
                <p className="text-muted" style={{color: "var(--color-text-secondary)"}}>Recuerda que puedes buscar por ubicación y/o habilidades</p>
            </div>
            <hr />
            {loading && candidates ?
                <Spinner className="justify-content-center align-self-center m-5" animation="border" role="status" variant="secondary">
                    <span className="visually-hidden">Loading...</span>
                </Spinner> 
                :
                <div className="d-flex flex-column gap-3 ms-5" style={{width: "85%"}}>
                    {candidates?.map((user) => {
                        return (
                            <Row key={user.idUser}>
                                <Col>
                                    <CandidateCard  data={user}/>
                                </Col>
                            </Row>
                        )
                    })}
                </div>
            }
        </>
    )
}