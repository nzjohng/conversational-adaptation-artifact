import React from 'react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';

const MiniTransactionHistory = ({ styleOffset }) => {
	const { currentStylesHistory } = useCurrentStyles();
	var index = currentStylesHistory.length - 1;
	var styleOffsetindex = parseInt(styleOffset);
	if ((index + styleOffsetindex) < 0) {
		styleOffsetindex = 0
	}
	var currentStyles = currentStylesHistory[index + styleOffsetindex];

	const mockTransactions = [
		{
			id: 'TXN001',
			name: 'Sarah',
			avatar: 'https://as1.ftcdn.net/v2/jpg/02/43/76/54/1000_F_243765470_a0hN5zuTKIonTbRGldi8KajuvhSiWvDx.jpg',
			status: 'received',
			amount: 1250.00,
			date: '2025-07-18'
		}
	];

    const getStatusStyle = (status) => {
        switch (status) {
            case 'received':
                return currentStyles.background_colours.payment_status.received;
            case 'paid':
                return currentStyles.background_colours.payment_status.paid;
            case 'pending':
                return currentStyles.background_colours.payment_status.pending;
            default:
                return currentStyles.background_colours.payment_status.default;
        }
    };

	return (
		<div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
			{/* Table */}
			<div className="overflow-x-auto">
				<table className="w-full">
					<tbody className="bg-white divide-y divide-gray-100">
						{mockTransactions.map((transaction) => (
							<tr key={transaction.id} className={`${currentStyles.interactions.hover.table}`}>
								{/* Name with Avatar */}
								<td className="px-6 py-4 whitespace-nowrap">
									<div className="flex items-center">
										<img
											className={`${currentStyles.images.avatars}`}
											src={transaction.avatar}
											alt={transaction.name}
										/>
										<div className="ml-4">
											<div className={`${currentStyles.text.paragraph}`}>
												{transaction.name}
											</div>
										</div>
									</div>
								</td>

								{/* Transaction ID */}
								<td className="px-6 py-4 whitespace-nowrap">
									<div className={`${currentStyles.text.paragraph}`}>
										{transaction.id}
									</div>
								</td>

								{/* Status */}
								<td className="px-6 py-4 whitespace-nowrap">
									<span className={`inline-flex px-3 py-1 ${currentStyles.text.paragraph} rounded-full border ${getStatusStyle(transaction.status)}`}>
										{transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
									</span>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
};

export default MiniTransactionHistory;
