
import React, { useState } from 'react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';

const mockTransactions = [
	// 2024
	{ id: 'T240101', name: 'Salary', merchant: 'Acme Corp', status: 'received', category: 'Income', amount: 4500.00, date: '2024-01-30' },
	{ id: 'T240102', name: 'Coles', merchant: 'Coles', status: 'paid', category: 'Groceries', amount: 120.35, date: '2024-02-02' },
	{ id: 'T240103', name: 'Opal Top-up', merchant: 'NSW Transport', status: 'paid', category: 'Transport', amount: 40.00, date: '2024-02-05' },
	{ id: 'T240104', name: 'Netflix', merchant: 'Netflix', status: 'paid', category: 'Entertainment', amount: 19.99, date: '2024-02-10' },
	{ id: 'T240105', name: 'GP Visit', merchant: 'Sydney Medical', status: 'paid', category: 'Health', amount: 75.50, date: '2024-03-03' },
	{ id: 'T240106', name: 'Rent', merchant: 'Sunrise Realty', status: 'paid', category: 'Bills', amount: 1800.00, date: '2024-03-01' },
	{ id: 'T240107', name: 'Amazon', merchant: 'Amazon AU', status: 'paid', category: 'Shopping', amount: 89.00, date: '2024-03-12' },
	{ id: 'T240108', name: 'Dining', merchant: 'Thai House', status: 'paid', category: 'Dining', amount: 56.80, date: '2024-03-15' },
	{ id: 'T240109', name: 'Fuel', merchant: 'BP', status: 'paid', category: 'Transport', amount: 70.12, date: '2024-04-04' },
	{ id: 'T240110', name: 'Transfer to Savings', merchant: 'Internal Transfer', status: 'paid', category: 'Transfers', amount: 500.00, date: '2024-04-05' },
	{ id: 'T240111', name: 'Bonus', merchant: 'Acme Corp', status: 'received', category: 'Income', amount: 1000.00, date: '2024-04-30' },
	{ id: 'T240112', name: 'Woolworths', merchant: 'Woolworths', status: 'paid', category: 'Groceries', amount: 145.90, date: '2024-05-01' },
	{ id: 'T240113', name: 'Uber', merchant: 'Uber', status: 'paid', category: 'Transport', amount: 23.45, date: '2024-05-03' },
	{ id: 'T240114', name: 'Kmart', merchant: 'Kmart', status: 'paid', category: 'Shopping', amount: 34.00, date: '2024-05-06' },
	{ id: 'T240115', name: 'Cinema', merchant: 'Hoyts', status: 'paid', category: 'Entertainment', amount: 28.00, date: '2024-05-12' },
	{ id: 'T240116', name: 'Airbnb', merchant: 'Airbnb', status: 'pending', category: 'Travel', amount: 320.00, date: '2024-06-20' },
	// 2025 H1
	{ id: 'T250101', name: 'Salary', merchant: 'Acme Corp', status: 'received', category: 'Income', amount: 4700.00, date: '2025-01-30' },
	{ id: 'T250102', name: 'Coles', merchant: 'Coles', status: 'paid', category: 'Groceries', amount: 132.10, date: '2025-02-02' },
	{ id: 'T250103', name: 'Opal Top-up', merchant: 'NSW Transport', status: 'paid', category: 'Transport', amount: 50.00, date: '2025-02-05' },
	{ id: 'T250104', name: 'Netflix', merchant: 'Netflix', status: 'paid', category: 'Entertainment', amount: 19.99, date: '2025-02-10' },
	{ id: 'T250105', name: 'Dentist', merchant: 'Smile Dental', status: 'paid', category: 'Health', amount: 210.00, date: '2025-03-07' },
	{ id: 'T250106', name: 'Rent', merchant: 'Sunrise Realty', status: 'paid', category: 'Bills', amount: 1850.00, date: '2025-03-01' },
	{ id: 'T250107', name: 'JB Hi-Fi', merchant: 'JB Hi-Fi', status: 'paid', category: 'Shopping', amount: 299.00, date: '2025-03-12' },
	{ id: 'T250108', name: 'Sushi Train', merchant: 'Sushi Train', status: 'paid', category: 'Dining', amount: 48.20, date: '2025-03-15' },
	{ id: 'T250109', name: 'Fuel', merchant: 'BP', status: 'paid', category: 'Transport', amount: 82.35, date: '2025-04-04' },
	{ id: 'T250110', name: 'Transfer to Savings', merchant: 'Internal Transfer', status: 'paid', category: 'Transfers', amount: 600.00, date: '2025-04-05' },
	{ id: 'T250111', name: 'Woolworths', merchant: 'Woolworths', status: 'paid', category: 'Groceries', amount: 152.75, date: '2025-05-01' },
	{ id: 'T250112', name: 'Uber', merchant: 'Uber', status: 'paid', category: 'Transport', amount: 26.50, date: '2025-05-03' },
	{ id: 'T250113', name: 'Kmart', merchant: 'Kmart', status: 'paid', category: 'Shopping', amount: 44.00, date: '2025-05-06' },
	{ id: 'T250114', name: 'Cinema', merchant: 'Hoyts', status: 'paid', category: 'Entertainment', amount: 32.00, date: '2025-05-12' },
	// July 2025 focus
	{ id: 'T250701', name: 'Salary', merchant: 'Acme Corp', status: 'received', category: 'Income', amount: 4800.00, date: '2025-07-30' },
	{ id: 'T250702', name: 'Groceries', merchant: 'Coles', status: 'paid', category: 'Groceries', amount: 165.22, date: '2025-07-02' },
	{ id: 'T250703', name: 'Dinner', merchant: 'Thai House', status: 'paid', category: 'Dining', amount: 62.40, date: '2025-07-05' },
	{ id: 'T250704', name: 'Electricity', merchant: 'EnergyCo', status: 'paid', category: 'Bills', amount: 210.35, date: '2025-07-06' },
	{ id: 'T250705', name: 'Fuel', merchant: 'BP', status: 'paid', category: 'Transport', amount: 95.10, date: '2025-07-10' },
	{ id: 'T250706', name: 'Headphones', merchant: 'JB Hi-Fi', status: 'paid', category: 'Shopping', amount: 129.00, date: '2025-07-12' },
	{ id: 'T250707', name: 'Netflix', merchant: 'Netflix', status: 'paid', category: 'Entertainment', amount: 19.99, date: '2025-07-10' },
	{ id: 'T250708', name: 'Pharmacy', merchant: 'Chemist Warehouse', status: 'paid', category: 'Health', amount: 34.99, date: '2025-07-14' },
	{ id: 'T250709', name: 'Airbnb', merchant: 'Airbnb', status: 'pending', category: 'Travel', amount: 420.00, date: '2025-07-18' },
	{ id: 'T250710', name: 'Transfer to Savings', merchant: 'Internal Transfer', status: 'paid', category: 'Transfers', amount: 650.00, date: '2025-07-21' },
	{ id: 'T250711', name: 'Woolworths', merchant: 'Woolworths', status: 'paid', category: 'Groceries', amount: 158.65, date: '2025-07-25' },
	{ id: 'T250712', name: 'Uber', merchant: 'Uber', status: 'paid', category: 'Transport', amount: 28.75, date: '2025-07-27' },
	// August 2025
	{ id: 'T250801', name: 'Salary', merchant: 'Acme Corp', status: 'received', category: 'Income', amount: 4800.00, date: '2025-08-30' },
	{ id: 'T250802', name: 'Coles', merchant: 'Coles', status: 'paid', category: 'Groceries', amount: 160.10, date: '2025-08-02' },
	{ id: 'T250803', name: 'Restaurant', merchant: 'Italiano', status: 'paid', category: 'Dining', amount: 74.30, date: '2025-08-05' },
	{ id: 'T250804', name: 'Water Bill', merchant: 'Sydney Water', status: 'paid', category: 'Bills', amount: 140.00, date: '2025-08-06' },
	{ id: 'T250805', name: 'Fuel', merchant: 'BP', status: 'paid', category: 'Transport', amount: 88.90, date: '2025-08-10' },
	{ id: 'T250806', name: 'Shoes', merchant: 'Nike', status: 'paid', category: 'Shopping', amount: 199.00, date: '2025-08-12' },
	{ id: 'T250807', name: 'Spotify', merchant: 'Spotify', status: 'paid', category: 'Entertainment', amount: 11.99, date: '2025-08-10' },
	{ id: 'T250808', name: 'Pharmacy', merchant: 'Chemist Warehouse', status: 'paid', category: 'Health', amount: 22.50, date: '2025-08-14' },
	{ id: 'T250809', name: 'Flight', merchant: 'Qantas', status: 'pending', category: 'Travel', amount: 820.00, date: '2025-08-18' },
	{ id: 'T250810', name: 'Transfer to Savings', merchant: 'Internal Transfer', status: 'paid', category: 'Transfers', amount: 700.00, date: '2025-08-21' },
	{ id: 'T250811', name: 'Woolworths', merchant: 'Woolworths', status: 'paid', category: 'Groceries', amount: 162.33, date: '2025-08-25' },
	{ id: 'T250812', name: 'Uber', merchant: 'Uber', status: 'paid', category: 'Transport', amount: 32.90, date: '2025-08-27' }
];

const TransactionHistory = ({ styleOffset }) => {
	const { currentStylesHistory } = useCurrentStyles();
	var index = currentStylesHistory.length - 1;
	var styleOffsetindex = parseInt(styleOffset);
	if ((index + styleOffsetindex) < 0) {
		styleOffsetindex = 0
	}
	var currentStyles = currentStylesHistory[index + styleOffsetindex];
	const [showAll, setShowAll] = useState(false);
	const sortedTransactions = [...mockTransactions].sort(
		(a, b) => new Date(b.date) - new Date(a.date)
	);
	const displayedTransactions = showAll ? sortedTransactions : sortedTransactions.slice(0, 5);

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
		<div
			className={`${currentStyles.container.large_component_container} ${currentStyles.background_colours.primary_colour}`}
		>
			<div
				className={`${currentStyles.text.heading} ${currentStyles.text.primary_text_colour} mb-4`}
			>
				Transaction History
			</div>
			<div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full">
						<thead className="bg-gray-50">
							<tr>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Merchant</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount (AUD)</th>
								<th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
							</tr>
						</thead>
						<tbody className="bg-white divide-y divide-gray-100">
							{displayedTransactions.map((t) => (
								<tr key={t.id} className={`${currentStyles.interactions.hover.table}`}>
									<td className="px-6 py-4 whitespace-nowrap">{t.name}</td>
									<td className="px-6 py-4 whitespace-nowrap">{t.merchant}</td>
									<td className="px-6 py-4 whitespace-nowrap">{t.category}</td>
									<td className="px-6 py-4 whitespace-nowrap">{t.id}</td>
									<td className="px-6 py-4 whitespace-nowrap">
										<span
											className={`inline-flex px-3 py-1 rounded-full border ${getStatusStyle(
												t.status
											)}`}
										>
											{t.status.charAt(0).toUpperCase() + t.status.slice(1)}
										</span>
									</td>
									<td className="px-6 py-4 whitespace-nowrap">
										{new Intl.NumberFormat("en-AU", {
											style: "currency",
											currency: "AUD",
										}).format(t.amount)}
									</td>
									<td className="px-6 py-4 whitespace-nowrap">{t.date}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{/* Show all / Show less button */}
				{mockTransactions.length > 5 && (
					<div className="px-6 py-3 flex justify-center">
						<button
							onClick={() => setShowAll(!showAll)}
							className="text-blue-600 hover:underline text-sm font-medium"
						>
							{showAll ? "Show Less" : "Show All"}
						</button>
					</div>
				)}

				<div className="px-6 py-3 text-sm text-gray-500">
					Showing {displayedTransactions.length} of {sortedTransactions.length} transactions
				</div>
			</div>
		</div>
	);
};

export default TransactionHistory;
export { mockTransactions as transactions };
