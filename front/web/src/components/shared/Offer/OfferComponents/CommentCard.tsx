import { Button, Dropdown, Form } from "react-bootstrap"
import type { CommentNode } from "../../../../types/Comment"
import { getDaysSince } from "../../../../utils/dateUtils"
import { useState } from "react"
import axios from "../../../../api/axios"
import { isAxiosError } from "axios"
import { BsThreeDotsVertical } from "react-icons/bs"

type Props = {
    idUser: string
    idOffer: string
    data: CommentNode
    parentAuthorName?: string
    replyingTo: number | null
    setReplyingTo: React.Dispatch<React.SetStateAction<number | null>>
    onReplyCreated: (newComment: CommentNode) => void
    handleDeleteComment: (idComment: number) => void
    showReportModal: React.Dispatch<React.SetStateAction<boolean>>
    setReportedComment: React.Dispatch<React.SetStateAction<number | null>>
}

export default function CommentCard({ idUser, idOffer, data, parentAuthorName, replyingTo, setReplyingTo, onReplyCreated, handleDeleteComment, showReportModal, setReportedComment }: Readonly<Props>){
    const [textarea, setTextarea] = useState("")
    
    const handleSubmitReply = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        try {

            const response = await axios.post('/comments/create',{
                idOffer: idOffer,
                content: textarea,
                idParentComment: data.idComment
            })

            const newComment: CommentNode = {
                ...response.data.data,
                children: []
            }

            onReplyCreated(newComment)

            setTextarea("")
            setReplyingTo(null)
        } catch (error) {
            if(isAxiosError(error)){
                console.log(error.response?.data)
            }
            console.log(error)
        }
    }


    return (
        <>
            {!data.isDeleted ? (
                <>
                    <div className="d-flex justify-content-between align-items-center">
                        <p className="fs-4 mb-1">{data.authorName}<small className="fs-6 text-muted">{parentAuthorName ? ` - En respuesta a ${parentAuthorName}`: ""}</small></p>
                        <p className="mb-1 ms-auto" style={{fontSize: "0.7rem"}}>{getDaysSince(data.createdAt)}</p>
                        <Dropdown title="Opciones">
                            <Dropdown.Toggle variant="link" bsPrefix="custom-dropdown-toggle">
                                <BsThreeDotsVertical size={22} color="gray" />
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                                {data.idUser === Number(idUser) && (
                                    <Dropdown.Item onClick={() => handleDeleteComment(data.idComment)}>Eliminar comentario</Dropdown.Item>
                                )}
                                {data.idUser !== Number(idUser) && (
                                    <Dropdown.Item onClick={() => {
                                        setReportedComment(data.idComment)
                                        showReportModal(true)
                                    }}>Reportar comentario</Dropdown.Item>
                                )}
                            </Dropdown.Menu>
                        </Dropdown>
                    </div>
                
                <p className="text-muted m-0 mb-1">{data.content}</p>
                {data.idUser !== Number(idUser) && (
                    <Button
                        className="btn-link bg-transparent mb-2 p-0"
                        onClick={() => {
                            if (replyingTo === data.idComment) {
                                setReplyingTo(null);
                                return;
                            }

                            setReplyingTo(data.idComment);
                        }}
                    >
                        {replyingTo === data.idComment
                            ? "Cancelar respuesta"
                            : `Responder a ${data.authorName}`}
                    </Button>
                )}
            </>
            ) : (
                <p className="text-muted fst-italic m-0 mb-1">
                    Este comentario fue eliminado
                </p>
            )}
            <div className="ms-4 border-start ps-3">
                {data.children.map(child => (
                    <CommentCard 
                        idUser={idUser}
                        idOffer={idOffer}
                        key={child.idComment} 
                        data={child} 
                        parentAuthorName={data.isDeleted ? "" : data.authorName}
                        replyingTo={replyingTo}
                        setReplyingTo={setReplyingTo}
                        onReplyCreated={onReplyCreated}
                        handleDeleteComment={handleDeleteComment}
                        setReportedComment={setReportedComment}
                        showReportModal={showReportModal}
                    />
                ))}
                {!data.isDeleted && replyingTo === data.idComment && (
                    <Form onSubmit={(e) => handleSubmitReply(e)}>
                        <Form.Group className="mb-3">
                            <Form.Control
                                autoFocus
                                as="textarea" 
                                rows={4}
                                value={textarea}
                                onChange={(e) => setTextarea(e.target.value)}
                                style={{
                                    width: '65%', 
                                    resize: 'none'
                                }}
                            />
                        </Form.Group>
                        <Button 
                            type="submit"
                        >
                            Enviar
                        </Button>
                    </Form>
                )}
            </div>
        </>
    )
}