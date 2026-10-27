import { Plus, DollarSign, Wallet, Building } from 'lucide-react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';

const Accounts = ({ styleOffset }) => {
    const { currentStylesHistory } = useCurrentStyles();
    var index = currentStylesHistory.length - 1;
    var styleOffsetindex = parseInt(styleOffset);
    if ((index + styleOffsetindex) < 0) {
        styleOffsetindex = 0
    }
    var currentStyles = currentStylesHistory[index + styleOffsetindex];

    const accounts = [
        { id: 1, type: 'Checking', name: 'Primary Checking', balance: 8567.43, accountNumber: '****1234' },
        { id: 2, type: 'Savings', name: 'Emergency Fund', balance: 12000.46, accountNumber: '****5678' },
        { id: 3, type: 'Investment', name: 'Portfolio Account', balance: 4000.00, accountNumber: '****9012' }
    ];
    return (
        <div className={`${currentStyles.container.large_component_container} ${currentStyles.background_colours.primary_colour}`}>
            <div className="flex items-center justify-between mb-6">
                <div className={`${currentStyles.text.heading}`}>My Accounts</div>
                <button className={`${currentStyles.background_colours.accent_colour} ${currentStyles.text.accented_component_text_colour} ${currentStyles.interactions.hover.buttons} flex items-center gap-2 px-4 py-2 rounded-lg`}>
                    <Plus size={16} />
                    Add Account
                </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {accounts.map((account) => (
                    <div key={account.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    {account.type === 'Checking' && <Wallet className="text-blue-600" size={20} />}
                                    {account.type === 'Savings' && <Building className="text-blue-600" size={20} />}
                                    {account.type === 'Investment' && <DollarSign className="text-blue-600" size={20} />}
                                </div>
                                <div>
                                    <div className={`${currentStyles.text.label} ${currentStyles.text.primary_text_colour}`}>{account.name}</div>
                                    <div className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour}`}>{account.type}</div>
                                </div>
                            </div>
                        </div>
                        <div className={`${currentStyles.text.heading} ${currentStyles.text.primary_text_colour} mb-2`}>
                            ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                        <div className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour}`}>{account.accountNumber}</div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Accounts