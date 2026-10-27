import { createContext, useContext, useState } from 'react';

const PaymentPrefillContext = createContext();

export const PaymentPrefillProvider = ({ children }) => {
    const [paymentPrefill, setPaymentPrefill] = useState(
        {
            existing_payee: { 
                selected: false, 
                name: null 
            },
            bank_account: { 
                selected: false, 
                bsb: "", 
                account_number: "", 
                account_name: "" 
            },
            pay_id: { 
                selected: false, 
                pay_id: null 
            },
            amount: 0.0,
            description: ""
            
        }
    );

    return (
        <PaymentPrefillContext.Provider value={{ paymentPrefill, setPaymentPrefill }}>
            {children}
        </PaymentPrefillContext.Provider>
    );
};

export const usePaymentPrefill = () => useContext(PaymentPrefillContext);
