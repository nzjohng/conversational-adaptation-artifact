import { CreditCard, Send, DollarSign, Building } from 'lucide-react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';

const QuickActions = ({ styleOffset }) => {
    const { currentStylesHistory } = useCurrentStyles();
    var index = currentStylesHistory.length - 1;
    var styleOffsetindex = parseInt(styleOffset);
    if ((index + styleOffsetindex) < 0) {
        styleOffsetindex = 0
    }
    var currentStyles = currentStylesHistory[index + styleOffsetindex];

    return (
        <div className={`${currentStyles.container.large_component_container} ${currentStyles.background_colours.primary_colour}`}>
            <div className={`${currentStyles.text.heading} ${currentStyles.text.primary_text_colour} mb-6`}>Quick Actions</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button className="p-6 border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Send className="text-blue-600" size={20} />
                    </div>
                    <div className={`${currentStyles.text.heading} ${currentStyles.text.primary_text_colour}`}>Transfer</div>
                </button>
                <button className="p-6 border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Building className="text-green-600" size={20} />
                    </div>
                    <div className={`${currentStyles.text.heading} ${currentStyles.text.primary_text_colour}`}>Pay Bills</div>
                </button>
                <button className="p-6 border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <DollarSign className="text-purple-600" size={20} />
                    </div>
                    <div className={`${currentStyles.text.heading} ${currentStyles.text.primary_text_colour}`}>Deposit</div>
                </button>
                <button className="p-6 border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-center">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <CreditCard className="text-orange-600" size={20} />
                    </div>
                    <div className={`${currentStyles.text.heading} ${currentStyles.text.primary_text_colour}`}>ATM</div>
                </button>
            </div>
        </div>
    )
}

export default QuickActions