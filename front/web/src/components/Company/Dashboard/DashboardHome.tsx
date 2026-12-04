import { isAxiosError } from "axios"
import { useEffect, useState } from "react"
import axios from "../../../api/axios"
import type { PaginatedResponse } from "../../../types/Pagination"
import type { OfferCompany } from "../../../types/Offer"
import CustomPagination from "../../shared/CustomPagination"
import { Alert, Button, Col, Row, Spinner } from "react-bootstrap"
import OfferCard from "../../shared/Offer/OfferCard"
import { useNavigate } from "react-router-dom"
import UseRequiredAuth from "../../../hooks/UseRequiredAuth"

export default function DashboardHome(){
    const auth = UseRequiredAuth()
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [page, setPage] = useState(1);
    const [responseOffers, setResponseOffers] = useState<PaginatedResponse<OfferCompany> | null>(null)
    const navigator = useNavigate()
    

    useEffect(() => {
        const fetchOffers = async () =>{
            try {
                setLoading(true)
                setError("")

                const response = await axios.get<PaginatedResponse<OfferCompany>>(`/offers/get/company/${auth.id}`, {
                    params: {
                        page: page,
                        limit: 4
                    }
                })

                setResponseOffers(response.data)
            } catch (error) {
                if(isAxiosError(error)){
                    console.log(error.response?.data)
                }
                setError("Error loading offers")
            }finally{
                setLoading(false)
            }
        }

        void fetchOffers()
    }, [page, auth.id])


    return (
        <div className="d-flex flex-column gap-4 m-4">
            {error &&
                <Alert variant="warning">
                    {error}
                </Alert>
            }
            <Button onClick={() => navigator('/dashboard/company/offer/create')}>+ Publicar nueva oferta</Button>
            {loading ? 
                <Spinner className="justify-content-center align-self-center m-5" animation="border" role="status" variant="secondary">
                    <span className="visually-hidden">Loading...</span>
                </Spinner> 
                :
                <Row className="row-gap-3">
                    {responseOffers?.data.map((offer: OfferCompany) => {
                        return (
                            <Col key={offer.idOffer} xs={12} md={6}>
                                <OfferCard data={offer} isCompany={true}/>
                            </Col>
                        )
                    })}
                </Row>
            }
            <CustomPagination page={page} totalPages={responseOffers?.totalPages} onChange={setPage}></CustomPagination>
        </div>
    )
}