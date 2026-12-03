import { useState } from "react"
import RegisterForm from "../../components/User/RegisterUser/RegisterForm";
import VerifyRegisterSMS from "../../components/User/RegisterUser/VerifyRegisterSMS";

type Props = {
    currentStep?: string
}

export default function RegisterPageUser(props: Readonly<Props>){
    const [step, setStep] = useState(props.currentStep ?? "register");

    const isVerifying = props.currentStep !== undefined

    return (
        <div className="d-flex justify-content-center align-items-center vh-100">
        {step === "register" && (
            <RegisterForm onNext={() => setStep("verify")}/>
        )}
        {step === "verify" && (
            <VerifyRegisterSMS onBack={() => setStep("register")} isVerifying={isVerifying}/>
        )}
        </div>
    )
}