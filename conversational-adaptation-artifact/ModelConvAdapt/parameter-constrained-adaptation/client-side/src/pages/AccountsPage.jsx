import Accounts from "../components/Accounts.jsx"
import Cards from "../components/Cards.jsx"
import { useLayout } from '../contexts/LayoutContext.jsx';

const AccountsPage = () => {
    const { layout } = useLayout();
    return (
        <>
        {layout.accounts_page.accounts_top && (
            <div className="space-y-8">
                <Accounts styleOffset={0}></Accounts>
                <Cards styleOffset={0}></Cards>
            </div>
        )}
        {layout.accounts_page.cards_top && (
            <div className="space-y-8">
                <Cards styleOffset={0}></Cards>
                <Accounts styleOffset={0}></Accounts>
            </div>
        )}
        </>
    )
}

export default AccountsPage