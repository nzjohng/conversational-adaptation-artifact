import { Plus } from 'lucide-react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';

const Cards = ({ styleOffset }) => {
    const { currentStylesHistory } = useCurrentStyles();
    var index = currentStylesHistory.length - 1;
    var styleOffsetindex = parseInt(styleOffset);
    if ((index + styleOffsetindex) < 0) {
        styleOffsetindex = 0
    }
    var currentStyles = currentStylesHistory[index + styleOffsetindex];

    const cards = [
        { id: 1, type: 'Debit', name: 'Primary Debit', lastFour: '1234', expiry: '12/26', status: 'Active' },
        { id: 2, type: 'Credit', name: 'Rewards Card', lastFour: '5678', expiry: '08/27', status: 'Active' },
        { id: 3, type: 'Credit', name: 'Travel Card', lastFour: '9012', expiry: '03/28', status: 'Frozen' }
    ];
    return (
        <div className={`${currentStyles.container.large_component_container} ${currentStyles.background_colours.primary_colour}`}>
            <div className="flex items-center justify-between mb-6">
                <div className={`${currentStyles.text.heading}`}>My Cards</div>
                <button className={`${currentStyles.background_colours.accent_colour} ${currentStyles.text.accented_component_text_colour} ${currentStyles.interactions.hover.buttons} flex items-center gap-2 px-4 py-2 rounded-lg`}> 
                    <Plus size={16} />
                    Add Card
                </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {cards.map((card) => (
                    <div key={card.id} className="relative">
                        <div className={`p-6 rounded-xl text-white ${card.type === 'Credit'
                                ? 'bg-gradient-to-br from-gray-800 to-gray-900'
                                : 'bg-gradient-to-br from-blue-600 to-blue-800'
                            }`}>
                            <div className="flex justify-between items-start mb-8">
                                <div className="text-lg font-medium">{card.name}</div>
                                <div className={`px-2 py-1 rounded text-xs ${card.status === 'Active'
                                        ? `${currentStyles.text.heading} ${currentStyles.background_colours.positive_colour}` 
                                        : `${currentStyles.text.heading} ${currentStyles.background_colours.negative_colour}`
                                    }`}>
                                    {card.status}
                                </div>
                            </div>
                            <div className={`${currentStyles.text.heading} tracking-wider mb-4`}>
                                •••• •••• •••• {card.lastFour}
                            </div>
                            <div className="flex justify-between items-end">
                                <div>
                                    <div className={`${currentStyles.text.label} opacity-70`}>VALID THRU</div>
                                    <div className={`${currentStyles.text.label}`}>{card.expiry}</div>
                                </div>
                                <div className={`${currentStyles.text.label}`}>
                                    {card.type.toUpperCase()}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Cards