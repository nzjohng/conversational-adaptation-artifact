import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';

const SpendingChart = ({ styleOffset }) => {
    const { currentStylesHistory } = useCurrentStyles();
    var index = currentStylesHistory.length - 1;
    var styleOffsetindex = parseInt(styleOffset);
    if ((index + styleOffsetindex) < 0) {
        styleOffsetindex = 0
    }
    var currentStyles = currentStylesHistory[index + styleOffsetindex];

    const spendingData = [
        { category: 'Food', amount: 850, color: '#3B82F6' },
        { category: 'Transport', amount: 320, color: '#8B5CF6' },
        { category: 'Shopping', amount: 1200, color: '#10B981' },
        { category: 'Entertainment', amount: 450, color: '#F59E0B' },
        { category: 'Bills', amount: 980, color: '#EF4444' },
        { category: 'Other', amount: 290, color: '#6B7280' }
    ];

    return (
        <div className={`${currentStyles.container.large_component_container} ${currentStyles.background_colours.primary_colour}`}>
            <div className={`${currentStyles.text.heading} ${currentStyles.text.primary_text_colour} mb-2`}>Spending by Category</div> 
            <div className="h-30">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={spendingData} margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                        <XAxis
                            dataKey="category"
                            axisLine={false}
                            tickLine={false}
                            className="text-gray-600"
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            className="text-gray-600"
                            tickFormatter={(value) => `$${value}`}
                        />
                        <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                            {spendingData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default SpendingChart