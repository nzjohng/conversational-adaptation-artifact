import TransactionHistory from "../components/TransactionHistory.jsx";
import BalanceCard from "../components/BalanceCard.jsx";
import SpendingChart from "../components/SpendingChart.jsx";
import { useLayout } from '../contexts/LayoutContext.jsx';

const Dashboard = () => {
    const { layout } = useLayout();

    return (
        <>
        {layout.dashboard.total_balance_spending_chart_top && (
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row gap-4 w-full">
                    {layout.dashboard.total_balance_left && (
                        <>
                        <div className="md:w-1/3">
                            <BalanceCard styleOffset={0}></BalanceCard>
                        </div>
                        <div className="md:w-2/3">
                            <SpendingChart styleOffset={0}></SpendingChart>
                        </div>
                        </>
                    )}
                    {layout.dashboard.spending_chart_left && (
                        <>
                        <div className="md:w-2/3">
                            <SpendingChart styleOffset={0}></SpendingChart>
                        </div>
                        <div className="md:w-1/3">
                            <BalanceCard styleOffset={0}></BalanceCard>
                        </div>
                        </>
                    )}
                </div>
                <TransactionHistory styleOffset={0}></TransactionHistory>
            </div>
        )}

        {layout.dashboard.transaction_history_top && (
            <div className="space-y-8">
                <TransactionHistory styleOffset={0}></TransactionHistory>
                <div className="flex flex-col md:flex-row gap-4 w-full">
                    {layout.dashboard.total_balance_left && (
                        <>
                        <div className="md:w-1/3">
                            <BalanceCard styleOffset={0}></BalanceCard>
                        </div>
                        <div className="md:w-2/3">
                            <SpendingChart styleOffset={0}></SpendingChart>
                        </div>
                        </>
                    )}
                    {layout.dashboard.spending_chart_left && (
                        <>
                        <div className="md:w-2/3">
                            <SpendingChart styleOffset={0}></SpendingChart>
                        </div>
                        <div className="md:w-1/3">
                            <BalanceCard styleOffset={0}></BalanceCard>
                        </div>
                        </>
                    )}
                </div>
            </div>
        )}
        </>
    )
}

export default Dashboard