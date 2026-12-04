import { Alert, Button, Card, Form, InputGroup } from "react-bootstrap";
import { IoEyeOff } from "react-icons/io5";
import "../../../css/Login/LoginPage.css";
import { useState } from "react";
import { IoMdEye } from "react-icons/io";
import logo from "../../../assets/Logo.png";
import { Link, useNavigate } from "react-router-dom";
import * as yup from "yup"
import { Formik } from "formik";
import axios from "../../../api/axios";
import UseAuth from "../../../hooks/UseAuth";
import { isAxiosError } from "axios";
import UseSms from "../../../hooks/UseSms";

const LOGIN_URL = "/auth/login/user";

type Props = {
    onLost: () => void
}

export default function LoginForm({onLost}: Readonly<Props>){
    const { setAuth } = UseAuth()
    const { setDocument } = UseSms()
    const [icon, setIcon] = useState(true);
    const [error, setError] = useState("")
    const navigator = useNavigate()

    const schema = yup.object().shape({
        document: yup.string().required("La cedula es requerida"),
        password: yup.string().required("La contraseña es requerida"),
    })

    return(
        <Card style={{ width: '45%' }} className="d-flex align-items-center justify-content-center">
            <Card.Body style={{width: "80%"}}>
                <div className="d-flex justify-content-center flex-column align-items-center">
                    <img src={logo} alt="logo" style={{ height: "180px", width: "180px", marginRight: "20px"}}  className="img-fluid" />
                    <p className="fw-bold fs-3 mb-0" style={{color: "var(--color-text-primary)"}}>UrNextJob</p>
                    <p className="fw-bold" style={{color: "var(--color-text-secondary)"}}>Usuario</p>
                </div>
                <Formik
                    validationSchema={schema} 
                    onSubmit={ async (values, {setSubmitting}) =>{
                        try {
                            const response = await axios.post(LOGIN_URL, JSON.stringify(values), {
                                headers: {"Content-Type": "application/json"},
                                withCredentials: true
                            });
                            const accessToken = response?.data?.accessToken;
                            const role = response?.data?.role;
                            const userId = response?.data?.idUser;
                            localStorage.removeItem('loggedOut')
                            setAuth({ accessToken, role, id: userId, resumeId: null });
                            await navigator("/dashboard/user");
                        } catch (error) {
                            if(isAxiosError(error)){
                                if(error.response?.status === 403){
                                    setError("Su usuario no ha sido verificado. Se le enviara a la pagina correspondiente.")

                                    await new Promise(resolve => setTimeout(resolve, 3000))

                                    setError("")
                                    setDocument(values.document)

                                    await navigator("/verify/user")
                                }
                            }
                        } finally{
                            setSubmitting(false);
                        }
                    }}
                    initialValues={{
                        document: "",
                        password: "",
                    }}
                >{({handleSubmit, handleChange, handleBlur, values, touched, errors, isValid}) => (
                    <Form noValidate onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-bold">Inicia sesion en tu cuenta</Form.Label>
                            <Form.Control 
                                type="text" 
                                placeholder="CC"
                                name="document"
                                value={values.document}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                isInvalid={touched.document && !! errors.document}
                            />
                            <Form.Control.Feedback type="invalid">{errors.document}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-bold">Contraseña</Form.Label>
                            <InputGroup>
                                <Form.Control 
                                    type={icon ? "password" : "text"} 
                                    placeholder="Contraseña..."
                                    name="password"
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    isInvalid={touched.password && !!errors.password}
                                />
                                <Button id="showPassword" onClick={() => setIcon(!icon)}>{(icon ? <IoEyeOff color="black" /> : <IoMdEye color="black" /> )}</Button>
                            </InputGroup>
                            <Form.Control.Feedback 
                                type="invalid" 
                                style={{ display: "block"}}
                            >
                                {touched.password && errors.password ? errors.password : ""}
                            </Form.Control.Feedback>
                            <Form.Text className="text-primary"><button type="button" className="btn btn-link p-0" onClick={onLost}>¿Olvidaste tu contraseña?</button></Form.Text>
                        </Form.Group>
                        <Button type="submit" className="btn btn-primary w-100" disabled={!isValid}>Iniciar sesión</Button>
                    </Form>
                )}
                </Formik>
                <div className="d-flex align-items-center justify-content-center gap-2">
                    <p className="mb-0">¿Aun no tienes cuenta?</p>
                    <button type="button" className="btn btn-link p-0" onClick={() => navigator("/register/user")}>Registrate aqui</button>
                </div>
                <div className="d-flex align-items-center justify-content-center gap-2 mt-2">
                    <Link to="/" className="btn btn-link link-underline-light p-0">Volver al inicio</Link>
                </div>
            </Card.Body>
            {error !== "" && (
                <div className="d-flex justify-content-center">
                    <Alert variant="info" className="mt-1" style={{width: "80%"}}>
                        {error}
                    </Alert>
                </div>
            )}
        </Card>
        
    );
}