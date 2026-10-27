import { createContext, useContext, useState } from 'react';

const LayoutContext = createContext();

export const LayoutProvider = ({ children }) => {
    const [layout, setLayout] = useState(
        {
            nav_bar: { 
                top: true, 
                side: false
            },
            dashboard: {
                total_balance_spending_chart_top: true,
                transaction_history_top: false,
                total_balance_left: true,
                spending_chart_left: false,
            },
            accounts_page: {
                accounts_top: true,
                cards_top: false
            },
            payments_page: {
                make_payment_top: true,
                quick_actions_top: false
            }
        }
    );

    return (
        <LayoutContext.Provider value={{ layout, setLayout }}>
            {children}
        </LayoutContext.Provider>
    );
};

export const useLayout = () => useContext(LayoutContext);