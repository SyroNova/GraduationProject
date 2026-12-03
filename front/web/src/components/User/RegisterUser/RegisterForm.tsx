import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../../assets/Logo.png";
import { Alert, Button, Card, Form, InputGroup } from "react-bootstrap";
import { IoEyeOff } from "react-icons/io5";
import { IoMdEye } from "react-icons/io";
import * as yup from "yup";
import { Formik } from "formik";
import axios from "../../../api/axios";
import UseSms from "../../../hooks/UseSms";
import UseAuth from "../../../hooks/UseAuth";
import UseResume from "../../../hooks/UseResume";
import { isAxiosError } from "axios";

const REGISTER_URL = "/users/register";

type Props = {
    onNext: () => void
}

export default function RegisterForm({onNext}: Readonly<Props>){
    const { setDocument } = UseSms()
    const { setAuth } = UseAuth()
    const { setResume } = UseResume()
    
    const [iconPassword, setIconPassword] = useState(true);
    const [iconPasswordConfirm, setIconPasswordConfirm] = useState(true);
    const [error, setError] = useState("")
    const navigator = useNavigate()


    const schema = yup.object().shape({
        name: yup.string().required("El nombre es requerido"),
        document: yup.string().required("La cedula es requerida"),
        documentType: yup.string().required("El tipo de cedula es requerido"),
        phone: yup.string().required("El telefono es requerido"),
        password: yup.string()
                .required("La contraseña es requerida")
                .min(8, "La contraseña debe tener minimo 8 caracteres")
                .max(64, "La contraseña no puede superar los 64 caracteres")
                .matches(/[A-Z]/, "Debe tener al menos una mayúscula")
                .matches(/[a-z]/, "Debe contener al menos una minúscula")
                .matches(/\d/, "Debe contener al menos un número"),
        verifyPassword: yup.string().oneOf([yup.ref("password")], "Las contraseñas no coinciden").required("Requerido"),
    })

    return(
        <Card style={{ width: '45%' }} className="d-flex align-items-center justify-content-center">
            <Card.Body style={{width: "80%"}}>
                <div className="d-flex justify-content-center flex-column align-items-center">
                    <img src={logo} alt="logo" style={{ height: "170px", width: "170px", marginRight: "20px"}}  className="img-fluid" />
                    <p className="fw-bold fs-3 mb-0" style={{color: "var(--color-text-primary)"}}>UrNextJob</p>
                    <p className="fw-bold mb-0" style={{color: "var(--color-text-secondary)"}}>Usuario</p>
                </div>
                <Formik
                    validationSchema={schema} 
                    onSubmit={async (values, { setSubmitting }) =>{
                        try {
                            const response = await axios.post(REGISTER_URL, JSON.stringify({
                                document: values.document,
                                documentType: values.documentType,
                                name: values.name,
                                phone: values.phone,
                                password: values.password,
                                role: 1
                            }), 
                                {
                                    headers: {"Content-Type": "application/json"},
                                    withCredentials: true
                                }
                            );
                            setDocument(values.document);

                            const accessToken = response?.data?.accessToken;
                            const role = response?.data?.role;
                            const userId = response?.data?.idUser;
                            const resumeId = response?.data?.idResume;
                            setAuth({ accessToken, role, id: userId, resumeId })

                            const idResume = response?.data?.idResume
                            setResume(prev => ({
                                ...(prev ?? {
                                    idResume: idResume,
                                    professionalProfile: {
                                        title: "",
                                        resume: ""
                                    },
                                    academicExperience: [],
                                    workExperience: [],
                                    skills: []
                                })
                            }))

                            onNext()
                        } catch (error) {
                            if(isAxiosError(error)){
                                console.log(error.response?.data);
                                if(error.response?.status === 409){
                                    setError("Si ya se registro antes porfavor inicie sesión. En caso de que no, contactese con nosotros.")

                                    setTimeout(() => {
                                        setError("")
                                    }, 3000)
                                }
                            }
                        } finally{
                            setSubmitting(false);
                        }
                    }}
                    initialValues={{
                        name: "",
                        document: "",
                        documentType: "",
                        phone: "",
                        password: "",
                        verifyPassword: ""
                    }}
                >
                {({handleSubmit, handleChange, handleBlur, values, touched, errors, isValid}) => {
                    const documentError =
                            (touched.documentType || touched.document)
                                ? errors.documentType || errors.document
                                : null;
                    return (
                        <Form noValidate onSubmit={handleSubmit}>
                            <Form.Group className="mb-3" controlId="name">
                                <Form.Label className="fw-bold">Nombre</Form.Label>
                                <Form.Control 
                                    type="text" 
                                    name="name" 
                                    value={values.name} 
                                    onChange={handleChange} 
                                    onBlur={handleBlur} 
                                    isInvalid={touched.name && !!errors.name}
                                />
                                <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="document">
                                <Form.Label className="fw-bold">Documento</Form.Label>
                                <InputGroup>
                                    <Form.Select 
                                        name="documentType"
                                        value={values.documentType}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        isInvalid={touched.documentType && !!errors.documentType}
                                        style={{ maxWidth: '80px' }}
                                    >
                                        <option value="" disabled>Tipo</option>
                                        <option value="CC">CC</option>
                                        <option value="TI">TI</option>
                                        <option value="CE">CE</option>
                                    </Form.Select>
                                    <Form.Control
                                        type="text"
                                        name="document"
                                        value={values.document}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        isInvalid={touched.document && !!errors.document}
                                        placeholder="Número de documento"
                                    />
                                </InputGroup>
                                {documentError && (
                                    <div className="text-danger mt-1">
                                        {documentError}
                                    </div>
                                )}
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="phone">
                                <Form.Label className="fw-bold">Numero de telefono</Form.Label>
                                <Form.Control 
                                    type="tel" 
                                    name="phone" 
                                    value={values.phone} 
                                    onChange={handleChange} 
                                    onBlur={handleBlur} 
                                    isInvalid={touched.phone && !!errors.phone}
                                />
                                <Form.Control.Feedback type="invalid">{errors.phone}</Form.Control.Feedback>
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="password">
                                <Form.Label className="fw-bold">Contraseña</Form.Label>
                                <InputGroup hasValidation>
                                    <Form.Control 
                                        type={iconPassword ? "password" : "text"} 
                                        placeholder="Contraseña..." 
                                        name="password" 
                                        value={values.password} 
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        isInvalid={touched.password && !!errors.password}
                                    />
                                    <Button type="button" id="showPassword" onClick={() => setIconPassword(!iconPassword)}>{(iconPassword ? <IoEyeOff color="black" /> : <IoMdEye color="black" /> )}</Button>
                                </InputGroup>
                                <Form.Control.Feedback 
                                    type="invalid" 
                                    style={{ display: "block" }}
                                >
                                    {touched.password && errors.password ? errors.password : ""}
                                </Form.Control.Feedback>
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="verifyPassword">
                                <Form.Label className="fw-bold">Confirmar contraseña</Form.Label>
                                <InputGroup hasValidation>
                                    <Form.Control 
                                        type={iconPasswordConfirm ? "password" : "text"} 
                                        placeholder="Confirme contraseña" 
                                        name="verifyPassword" 
                                        value={values.verifyPassword} 
                                        onChange={handleChange} 
                                        onBlur={handleBlur}
                                        isInvalid={touched.verifyPassword && !!errors.verifyPassword}
                                    />
                                    <Button type="button" id="showPassword" onClick={() => setIconPasswordConfirm(!iconPasswordConfirm)}>{(iconPasswordConfirm ? <IoEyeOff color="black" /> : <IoMdEye color="black" /> )}</Button>
                                </InputGroup>
                                <Form.Control.Feedback 
                                    type="invalid" 
                                    style={{ display: "block" }}
                                >
                                    {touched.verifyPassword && errors.verifyPassword ? errors.verifyPassword : ""}
                                </Form.Control.Feedback>
                            </Form.Group>
                            <Button type="submit" className="btn btn-primary w-100" disabled={!isValid}>Registrarse</Button>
                        </Form>
                    )
                }}  
                </Formik>
                <div className="d-flex align-items-center justify-content-center gap-2">
                    <p className="mb-0">¿Ya tienes una cuenta?</p>
                    <button type="button" className="btn btn-link p-0" onClick={() => navigator("/login/user")}>Inicia sesion aqui</button>
                </div>
                <div className="d-flex align-items-center justify-content-center gap-2 mt-2">
                    <Link to="/" className="btn btn-link link-underline-light p-0">Volver al inicio</Link>
                </div>
            </Card.Body>
            {error !== "" && (
                <div className="d-flex justify-content-center">
                    <Alert variant="info" className="mt-4" style={{width: "80%"}}>
                        {error}
                    </Alert>
                </div>
            )}
        </Card>
    );
}