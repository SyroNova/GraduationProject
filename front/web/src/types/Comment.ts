export default interface Comment{
    idUser: number
    idComment: number
    content: string
    createdAt: string
    idParentComment: number | null
    authorName: string
    authorType: "company" | "user"
    isDeleted: boolean
}

export interface CommentNode extends Comment{
    children: CommentNode[]
}