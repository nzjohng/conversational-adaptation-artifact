import React, { useState } from 'react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';
import MiniTransactionHistory from './MiniTransactionHistory.jsx';

const StyleHistory = ({ styleOffset }) => {
	const { currentStylesHistory, revertStyle } = useCurrentStyles();
	var index = currentStylesHistory.length - 1;
	var styleOffsetindex = parseInt(styleOffset);
	if ((index + styleOffsetindex) < 0) {
		styleOffsetindex = 0
	}
	var currentStyles = currentStylesHistory[index + styleOffsetindex];
	const [isOpen, setIsOpen] = useState(false);

	const handleRevert = async (index) => {
		revertStyle(index)
		setIsOpen(!isOpen)
	}

	return (
		<>
			{/* Floating Button */}
			<button
				onClick={() => { setIsOpen(!isOpen) }}
				className={`fixed bottom-6 left-6 px-4 py-2 ${currentStyles.background_colours.accent_colour} ${currentStyles.text.accented_component_text_colour} rounded-lg ${currentStyles.text.label} disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 ${isOpen
						? 'bg-red-500 hover:bg-red-600'
						: 'bg-blue-600 hover:bg-blue-700 hover:scale-110'
					}`}
				aria-label={isOpen ? 'Close history' : 'Open history'}
			>
				{isOpen ? (
					<span>Hide history</span>
				) : (<span>Show history</span>)
				}
			</button>
			{/* the history thing */}
			{isOpen &&
				<div className="fixed bottom-24 left-6 w-96 max-w-[calc(100vw-3rem)] max-h-[calc(80vh-3rem)] bg-blue-600 rounded-xl shadow-2xl border border-gray-200 overflow-scroll">
					<h1>Page Style History</h1>
					<div>
						{currentStylesHistory.map((style, index) => (
							<div key={index} style={{ margin: "10px" }} >
								<span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
									<h3>{"Style " + (index + 1)}</h3><button
										onClick={() => handleRevert(index)}
										className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2"
									>
										<>
											<span>Revert to this version</span>
										</>
									</button>
								</span>
								{currentStylesHistory[index] !== undefined && <MiniTransactionHistory styleOffset={index - (currentStylesHistory.length - 1)} ></MiniTransactionHistory>}
							</div>
						))}
					</div>
				</div>}
		</>
	);
};

export default StyleHistory;