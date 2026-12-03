import { Formik } from "formik";
import { useEffect, useState } from "react";
import { Button, Card, Col, Form, Row } from "react-bootstrap";
import { useLocation, useParams } from "react-router-dom";
import * as yup from "yup"
import axios from "../../../api/axios";
import type { OfferCompany } from "../../../types/Offer";
import { isAxiosError } from "axios";

export default function DashboardOfferCreate(){
    const { id } = useParams()

    const location = useLocation()

    const isEditing = location.pathname.includes('offer/edit')
    
    const [offer, setOffer] = useState<OfferCompany | null>(null)
    
    const schema = yup.object().shape({
        title: yup.string().required("Porfavor ingrese el titulo"),
        expireDate: yup.string().notRequired(),
        description: yup.string().required("Ingrese la descripcion de la oferta"),
        location: yup.string().required("Ingrese la ubicacion de la oferta"),
        contractType: yup.string().required("Seleccione el tipo de contrato"),
        salaryMin: yup.number().required("Ingrese el salario minimo"),
        salaryMax: yup.number()
            .transform(
                (values, originalValue) =>  originalValue === '' ? undefined : values
            ).nullable()
            .notRequired()
    })

    useEffect(() => {
        if(id){
            const fetchOffer = async () => {
                try {
                    const response = await axios.get(`/offers/get/${id}`)

                    setOffer(response.data)
                } catch (error) {
                    console.log(error)
                }
            }

            void fetchOffer()
        }
    }, [id])

    return (
        <>
            <h1 className="m-5">Publica una nueva oferta</h1>
            <Formik
                enableReinitialize
                validationSchema={schema}
                onSubmit={async (values) => {
                    try {
                        const payload = {
                            ...values,
                            expireDate: values.expireDate || null,
                            salaryMax: values.salaryMax || null
                        }
                        if(isEditing){
                            const response = await axios.patch(`/offers/update/${id}`, payload)

                            console.log(response.data)

                            //TODO: THINK ABOUT WHERE IT GOES

                            return
                        }
                        const response = await axios.post('/offers/create', payload)

                        console.log(response.data)
                    } catch (error) {
                        if(isAxiosError(error)){
                            console.log(error.response?.data)
                        }
                        console.log(error)
                    }
                }}
                initialValues={{
                    title: offer?.title ?? "",
                    expireDate: offer?.expireDate ?? "",
                    description: offer?.description ?? "",
                    location: offer?.location ?? "",
                    contractType: offer?.contractType ??"",
                    salaryMin: offer?.salaryMin ?? "",
                    salaryMax: offer?.salaryMax ?? ""
                }}
            >{({handleSubmit, handleChange, handleBlur, values, touched, errors, isValid}) => (
                <Form noValidate onSubmit={handleSubmit}>
                    <div className="d-flex flex-column gap-4 m-5">
                        <Card>
                            <Card.Body className="m-4">
                                <Card.Title className="mb-4">Información básica</Card.Title>
                                <Card.Text>
                                    <Row className="mb-4">
                                        <Col>
                                            <Form.Group>
                                                <Form.Label>Titulo del cargo</Form.Label>
                                                <Form.Control 
                                                    type="text"
                                                    placeholder="Ej: Mesero/a - Restaurante"
                                                    name="title"
                                                    value={values.title}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    isInvalid={touched.title && !!errors.title}
                                                />
                                                <Form.Control.Feedback type="invalid">{errors.title}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                        <Col>
                                            <Form.Group>
                                                <Form.Label>Fecha de vencimiento</Form.Label>
                                                <Form.Control 
                                                    type="date"
                                                    name="dateEnd"
                                                    value={values.expireDate}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    isInvalid={touched.expireDate && !!errors.expireDate}
                                                />
                                                <Form.Control.Feedback type="invalid">{errors.expireDate}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                    </Row>
                                    <Row className="mb-4">
                                        <Col>
                                            <Form.Group>
                                                <Form.Label>Ubicacion</Form.Label>
                                                <Form.Control 
                                                    type="text"
                                                    placeholder="Bogotá, Colombia"
                                                    name="location"
                                                    value={values.location}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    isInvalid={touched.location && !!errors.location}
                                                />
                                                <Form.Control.Feedback type="invalid">{errors.location}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                        <Col>
                                            <Form.Group>
                                                <Form.Label>Tipo de contrato</Form.Label>
                                                <Form.Select 
                                                    name="contractType"
                                                    value={values.contractType}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    isInvalid={touched.contractType && !!errors.contractType}
                                                >
                                                    <option value="" disabled>Seleccionar</option>
                                                    <option value="TIEMPO_COMPLETO">Tiempo completo</option>
                                                    <option value="MEDIO_TIEMPO">Medio tiempo</option>
                                                    <option value="POR_HORAS">Por horas</option>
                                                    <option value="TEMPORAL">Temporal</option>
                                                </Form.Select>
                                                <Form.Control.Feedback type="invalid">{errors.contractType}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col>
                                            <Form.Group>
                                                <Form.Label>Salario minimo</Form.Label>
                                                <Form.Control 
                                                    type="text"
                                                    placeholder="1200000"
                                                    name="salaryMin"
                                                    value={values.salaryMin}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    isInvalid={touched.salaryMin && !!errors.salaryMin}
                                                />
                                                <Form.Control.Feedback type="invalid">{errors.salaryMin}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                        <Col>
                                            <Form.Group>
                                                <Form.Label>Salario maximo</Form.Label>
                                                <Form.Control 
                                                    type="text"
                                                    placeholder="1500000"
                                                    name="salaryMax"
                                                    value={values.salaryMax}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    isInvalid={touched.salaryMax && !!errors.salaryMax}
                                                />
                                                <Form.Control.Feedback type="invalid">{errors.salaryMax}</Form.Control.Feedback>
                                            </Form.Group>
                                        </Col>
                                    </Row>
                                </Card.Text>
                            </Card.Body>
                        </Card>
                        <Card>
                            <Card.Body className="m-4">
                                <Card.Title className="mb-4">Descripción</Card.Title>
                                <Card.Text>
                                    <Form.Group>
                                        <Form.Label>Descripción del cargo</Form.Label>
                                        <Form.Control 
                                            as="textarea" 
                                            rows={4} 
                                            style={{ resize: 'none' }}
                                            name="description"
                                            value={values.description}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            isInvalid={touched.description && !!errors.description}
                                        />
                                        <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
                                    </Form.Group>
                                </Card.Text>
                            </Card.Body>
                        </Card>
                        <div className="d-flex gap-4">
                            <Button type="submit" disabled={!isValid}>{id ? "Editar oferta" : "Publicar oferta"}</Button>
                            <Button variant="secondary">Cancelar</Button>
                        </div>
                    </div>
                </Form>
            )}
            </Formik>
        </>
    )
}