import { createContext, useMemo, useState } from "react";

type SmsContextType = {
    document: string | null;
    setDocument: React.Dispatch<React.SetStateAction<string | null>>;
};

const SmsContext = createContext<SmsContextType | null> (null);

export const SmsProvider = ({ children }: {children: React.ReactNode}) => {
    const [document, setDocument] = useState<string | null>(null);

    const value = useMemo(() => ({
        document,
        setDocument
    }), [document])

    return (
        <SmsContext.Provider value={value}>
            {children}
        </SmsContext.Provider>
    )
}

export default SmsContext;