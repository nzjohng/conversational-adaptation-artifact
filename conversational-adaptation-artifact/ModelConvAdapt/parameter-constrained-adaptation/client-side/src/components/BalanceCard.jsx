import React, { useState } from 'react';
import {Eye, EyeOff} from 'lucide-react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';

const BalanceCard = ({ styleOffset }) => {
    const { currentStylesHistory } = useCurrentStyles();
    var index = currentStylesHistory.length - 1;
    var styleOffsetindex = parseInt(styleOffset);
    if ((index + styleOffsetindex) < 0) {
        styleOffsetindex = 0
    }
    var currentStyles = currentStylesHistory[index + styleOffsetindex];

    const totalBalance = 24567.89;
    const [balanceVisible, setBalanceVisible] = useState(true);

    return (
        <div className={`${currentStyles.background_colours.accent_colour} rounded-2xl p-8 ${currentStyles.text.accented_component_text_colour} shadow-2xl`}> 
            <div className="flex items-center justify-between mb-4">
                <div className={`${currentStyles.text.heading} ${currentStyles.text.accented_component_text_colour}`}>Total Balance</div> 
                <button
                    onClick={() => setBalanceVisible(!balanceVisible)}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                    {balanceVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
            </div>
            <div className="text-4xl font-bold mb-2">
                {balanceVisible ? `$${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '••••••'}
            </div>
            <div className={`${currentStyles.text.accented_component_text_colour}`}>Across all accounts</div>
        </div>
    )
}

export default BalanceCard