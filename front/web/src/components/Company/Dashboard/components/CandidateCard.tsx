import { Button, Card } from "react-bootstrap"
import type { UserWithResume } from "../../../../types/User"
import { Link, useNavigate } from "react-router-dom"
import { FiDownload, FiEye  } from "react-icons/fi"

type Props = {
    data: UserWithResume
}

export default function CandidateCard({ data }: Readonly<Props>){
    const navigator = useNavigate()
    
    return (
        <Card>
            <Card.Body>
                <Card.Title className="mb-4">
                    <Link className="text-black" to={`/dashboard/company/candidate/${data.idUser}/${data.idResume}`}>{data.name}</Link>
                </Card.Title>
                <div className="d-flex gap-3">
                    <Button className="d-flex gap-2 align-items-center" onClick={() => navigator(`/dashboard/company/candidate/${data.idUser}/${data.idResume}`)}>
                        <FiEye />
                        Ver CV completo
                    </Button>
                    <Button variant="light" className="d-flex gap-2 align-items-center text-black">
                        <FiDownload />
                        Descargar CV
                    </Button>
                </div>
            </Card.Body>
        </Card>
    )
}