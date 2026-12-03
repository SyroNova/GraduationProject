import { useState } from "react"
import axios from "../../api/axios"
import { Button, Form, Modal } from "react-bootstrap"

type Props = {
    showReportModal: boolean
    setShowReportModal: React.Dispatch<React.SetStateAction<boolean>>
    idReported: number | null
    typeReported: string
    setSuccess: () => void
    setError: () => void
}

export default function ReportModal(props: Readonly<Props>){
    const [reasonReport, setReasonReport] = useState("")

    const handleReportComment = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()

        const targetType = props.typeReported
        const targetId = props.idReported
        const reason = reasonReport

        try {
            await axios.post('/report/create', {
                targetType,
                targetId,
                reason
            })

            props.setSuccess()
        } catch (error) {
            console.log(error)

            props.setError()
        } finally{
            props.setShowReportModal(false)
        }
    }

    return (
        <Modal
            show={props.showReportModal}
            onHide={() => props.setShowReportModal(false)}
            centered
        >
            <Modal.Header closeButton>
                <Modal.Title>
                    <Form.Label htmlFor="reportReason">
                        Motivo del reporte
                    </Form.Label>
                </Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleReportComment}>
                <Modal.Body>
                        <Form.Control
                            id="reportReason"
                            as="textarea"
                            rows={4}
                            style={{ resize: 'none' }}
                            name="reason"
                            value={reasonReport}
                            onChange={(e) => {
                                setReasonReport(e.target.value)
                            }}
                            placeholder="Describe el motivo del reporte"
                            required
                        />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => props.setShowReportModal(false)}>Cancelar</Button>
                    <Button type="submit" variant="danger">Reportar</Button>
                </Modal.Footer>
            </Form>
        </Modal>
    )
}