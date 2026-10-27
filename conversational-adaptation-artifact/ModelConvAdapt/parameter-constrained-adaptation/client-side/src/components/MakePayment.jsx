import React, { useState, useRef, useEffect } from 'react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext';
import { usePaymentPrefill } from '../contexts/PaymentPrefillContext';

const MakePayment = ({ currentFunds = 5000.00, styleOffset }) => {
	const { currentStylesHistory } = useCurrentStyles();
	var index = currentStylesHistory.length - 1;
	var styleOffsetindex = parseInt(styleOffset);
	if ((index + styleOffsetindex) < 0) {
		styleOffsetindex = 0
	}
	var currentStyles = currentStylesHistory[index + styleOffsetindex];


	const { paymentPrefill } = usePaymentPrefill();
	// Mock payees data
	const mockPayees = [
		{ id: 'payee_001', name: 'Sarah Johnson', avatar: 'https://as1.ftcdn.net/v2/jpg/02/43/76/54/1000_F_243765470_a0hN5zuTKIonTbRGldi8KajuvhSiWvDx.jpg' },
		{ id: 'payee_002', name: 'Michael Brown', avatar: 'https://as1.ftcdn.net/jpg/02/43/12/34/1000_F_243123463_zTooub557xEWABDLk0jJklDyLSGl2jrr.jpg' },
		{ id: 'payee_003', name: 'Emma Rodriguez', avatar: 'https://images.pexels.com/photos/33463141/pexels-photo-33463141.jpeg' },
		{ id: 'payee_004', name: 'David Kim', avatar: 'https://cdn.pixabay.com/photo/2022/01/14/06/58/man-6936619_1280.jpg' },
		{ id: 'payee_005', name: 'Lisa Thompson', avatar: 'https://media.istockphoto.com/id/1587604256/photo/portrait-lawyer-and-black-woman-with-tablet-smile-and-happy-in-office-workplace-african.jpg?s=612x612&w=0&k=20&c=n9yulMNKdIYIQC-Qns8agFj6GBDbiKyPRruaUTh4MKs=' },
		{ id: 'payee_006', name: 'James Wilson', avatar: 'https://thumbs.dreamstime.com/b/portrait-happy-old-man-smiling-looking-camera-36503172.jpg' }
	];

	// Helper function to validate prefill data structure
	const validatePrefillData = (data) => {
		console.log(data);
		if (!data || typeof data !== 'object') return false;

		// Check if at least one payment method is selected
		const hasValidPaymentMethod =
			(data.existing_payee?.selected === true) ||
			(data.bank_account?.selected === true) ||
			(data.pay_id?.selected === true);

		return hasValidPaymentMethod;
	};

	// Check if current field is prefilled
	const isFieldPrefilled = (fieldType, fieldName = null) => {
		if (!paymentPrefill) return false;

		switch (fieldType) {
			case 'existing_payee_search':
				return paymentPrefill.existing_payee?.selected && paymentPrefill.existing_payee?.name;
			case 'bank_account':
				return paymentPrefill.bank_account?.selected && paymentPrefill.bank_account?.[fieldName];
			case 'pay_id':
				return paymentPrefill.pay_id?.selected && paymentPrefill.pay_id?.pay_id;
			case 'amount':
				return paymentPrefill.amount !== null && paymentPrefill.amount !== undefined;
			case 'description':
				return !!paymentPrefill.description;
			default:
				return false;
		}
	};

	// Initialise form state with prefill data
	const initializeFormState = () => {
		if (!paymentPrefill || !validatePrefillData(paymentPrefill)) return;

		// Determine which payment method is selected
		if (paymentPrefill.existing_payee?.selected) {
			setPaymentMethod('existing');
			if (paymentPrefill.existing_payee.name) {
				setSearchQuery(paymentPrefill.existing_payee.name);
				// Note: Don't auto-select payee, just prefill the search field
			}
		} else if (paymentPrefill.bank_account?.selected) {
			setPaymentMethod('account');
			if (paymentPrefill.bank_account.bsb) setBsb(paymentPrefill.bank_account.bsb);
			if (paymentPrefill.bank_account.account_number) setAccountNumber(paymentPrefill.bank_account.account_number);
			if (paymentPrefill.bank_account.account_name) setAccountName(paymentPrefill.bank_account.account_name);
		} else if (paymentPrefill.pay_id?.selected) {
			setPaymentMethod('payid');
			if (paymentPrefill.pay_id.pay_id) setPayId(paymentPrefill.pay_id.pay_id);
		}

		// Set amount and description
		if (paymentPrefill.amount !== null && paymentPrefill.amount !== undefined) {
			setAmount(paymentPrefill.amount.toString());
		}
		if (paymentPrefill.description) {
			setDescription(paymentPrefill.description);
		}
	};

	// Initialise form when component mounts or prefillData changes
	useEffect(() => {
		initializeFormState();
	}, [paymentPrefill]);

	// Form state
	const [paymentMethod, setPaymentMethod] = useState('existing'); // 'existing', 'account', 'payid'
	const [selectedPayee, setSelectedPayee] = useState(null);
	const [searchQuery, setSearchQuery] = useState('');
	const [filteredPayees, setFilteredPayees] = useState([]);
	const [showSuggestions, setShowSuggestions] = useState(false);

	// Account details form
	const [accountNumber, setAccountNumber] = useState('');
	const [bsb, setBsb] = useState('');
	const [accountName, setAccountName] = useState('');
	const [payId, setPayId] = useState('');

	// Payment details
	const [amount, setAmount] = useState('');
	const [description, setDescription] = useState('');

	// UI state
	const [isProcessing, setIsProcessing] = useState(false);
	const [status, setStatus] = useState('');
	const [error, setError] = useState('');
	const [amountError, setAmountError] = useState(false);

	// Refs
	const searchInputRef = useRef(null);
	const suggestionsRef = useRef(null);

	// Handle existing payee search
	useEffect(() => {
		if (paymentMethod === 'existing' && searchQuery.trim()) {
			const filtered = mockPayees.filter(payee =>
				payee.name.toLowerCase().includes(searchQuery.toLowerCase())
			);
			setFilteredPayees(filtered);
			setShowSuggestions(true);
		} else {
			setFilteredPayees([]);
			setShowSuggestions(false);
		}
	}, [searchQuery, paymentMethod]);

	// Clear status and error after delay
	useEffect(() => {
		if (status || error) {
			const timer = setTimeout(() => {
				setStatus('');
				setError('');
			}, 5000);
			return () => clearTimeout(timer);
		}
	}, [status, error]);

	// Handle payee selection
	const handlePayeeSelect = (payee) => {
		setSelectedPayee(payee);
		setSearchQuery(payee.name);
		setShowSuggestions(false);
	};

	// Handle payment method change
	const handlePaymentMethodChange = (method) => {
		setPaymentMethod(method);
		// Only reset fields if not from prefill initialisation
		if (!paymentPrefill || !isInitializing) {
			setSelectedPayee(null);
			setSearchQuery('');
			setAccountNumber('');
			setBsb('');
			setAccountName('');
			setPayId('');
		}
		setError('');
		setAmountError(false);
	};

	// Track if we're in the initialisation phase
	const [isInitializing, setIsInitializing] = useState(true);

	useEffect(() => {
		// Mark initialisation as complete after a short delay
		const timer = setTimeout(() => setIsInitializing(false), 100);
		return () => clearTimeout(timer);
	}, []);

	// Validate form
	const validateForm = () => {
		const paymentAmount = parseFloat(amount);

		if (!amount || isNaN(paymentAmount) || paymentAmount <= 0) {
			setError('Please enter a valid payment amount');
			setAmountError(true);
			return false;
		}

		if (paymentAmount > currentFunds) {
			setError('Insufficient funds for this payment');
			setAmountError(true);
			return false;
		}

		if (!description.trim()) {
			setError('Please enter a payment description');
			return false;
		}

		// Validate based on payment method
		if (paymentMethod === 'existing' && !selectedPayee) {
			setError('Please select a payee from the list');
			return false;
		}

		if (paymentMethod === 'account') {
			if (!accountNumber.trim() || !bsb.trim() || !accountName.trim()) {
				setError('Please fill in all account details');
				return false;
			}

			// Basic BSB validation (6 digits)
			if (!/^\d{6}$/.test(bsb.replace('-', ''))) {
				setError('BSB must be 6 digits (e.g., 123-456)');
				return false;
			}

			// Basic account number validation
			if (!/^\d{6,10}$/.test(accountNumber)) {
				setError('Account number must be 6-10 digits');
				return false;
			}
		}

		if (paymentMethod === 'payid' && !payId.trim()) {
			setError('Please enter a PayID');
			return false;
		}

		return true;
	};

	// Handle form submission
	const handleSubmit = async () => {
		setError('');
		setAmountError(false);

		if (!validateForm()) {
			return;
		}

		setIsProcessing(true);
		setStatus('Processing payment...');

		try {
			// Simulate API call delay
			await new Promise(resolve => setTimeout(resolve, 2000));

			// Simulate payment processing
			const paymentAmount = parseFloat(amount);

			if (paymentAmount > currentFunds) {
				throw new Error('Insufficient funds');
			}

			// Success - clear form
			setSelectedPayee(null);
			setSearchQuery('');
			setAccountNumber('');
			setBsb('');
			setAccountName('');
			setPayId('');
			setAmount('');
			setDescription('');
			setStatus('✓ Payment sent successfully!');

		} catch (err) {
			if (err.message === 'Insufficient funds') {
				setError('Insufficient funds for this payment');
				setAmountError(true);
			} else {
				setError('Payment failed. Please try again.');
			}
			setStatus('');
		} finally {
			setIsProcessing(false);
		}
	};

	// Handle click outside suggestions
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (suggestionsRef.current && !suggestionsRef.current.contains(event.target) &&
				searchInputRef.current && !searchInputRef.current.contains(event.target)) {
				setShowSuggestions(false);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	return (
		<div className={`${currentStyles.container.large_component_container} ${currentStyles.background_colours.primary_colour} mx-auto`}>
			{/* Header */}
			<div className="mb-6">
				<div className={`${currentStyles.text.title} ${currentStyles.text.primary_text_colour}`}>Make Payment</div>
				<p className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour}`}>
					Available balance: <span className={`${currentStyles.text.positive_or_incoming_funds_colour}`}>${currentFunds.toFixed(2)}</span>
				</p>
				{paymentPrefill && validatePrefillData(paymentPrefill) && (
					<div className={` mt-2 flex items-center space-x-2 ${currentStyles.text.notice}`}>
						<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<span>Some fields have been prefilled for you</span>
					</div>
				)}
			</div>

			{/* Status Messages */}
			{status && (
				<div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
					<p className="text-green-800 font-medium">{status}</p>
				</div>
			)}

			{error && (
				<div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg" role="alert">
					<p className="text-red-800 font-medium">{error}</p>
				</div>
			)}

			{/* Payment Method Selection */}
			<div className="mb-6">
				<fieldset>
					<legend className={`${currentStyles.text.label} ${currentStyles.text.primary_text_colour} mb-3`}>Choose payment method</legend>
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
						<button
							onClick={() => handlePaymentMethodChange('existing')}
							className={`p-4 border rounded-lg text-left transition-all ${paymentMethod === 'existing'
								? `${currentStyles.interactions.option_selection.selected}`
								: `${currentStyles.interactions.option_selection.unselected}`
								}`}
							aria-pressed={paymentMethod === 'existing'}
						>
							<div className={`${currentStyles.text.label} ${currentStyles.text.primary_text_colour}`}>Existing Payee</div>
							<div className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour}`}>Search saved contacts</div>
						</button>

						<button
							onClick={() => handlePaymentMethodChange('account')}
							className={`p-4 border rounded-lg text-left transition-all ${paymentMethod === 'account'
								? `${currentStyles.interactions.option_selection.selected}`
								: `${currentStyles.interactions.option_selection.unselected}`
								}`}
							aria-pressed={paymentMethod === 'account'}
						>
							<div className={`${currentStyles.text.label} ${currentStyles.text.primary_text_colour}`}>Bank Account</div>
							<div className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour}`}>BSB & Account number</div>
						</button>

						<button
							onClick={() => handlePaymentMethodChange('payid')}
							className={`p-4 border rounded-lg text-left transition-all ${paymentMethod === 'payid'
								? `${currentStyles.interactions.option_selection.selected}`
								: `${currentStyles.interactions.option_selection.unselected}`
								}`}
							aria-pressed={paymentMethod === 'payid'}
						>
							<div className={`${currentStyles.text.label} ${currentStyles.text.primary_text_colour}`}>PayID</div>
							<div className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour}`}>Phone or email</div>
						</button>
					</div>
				</fieldset>
			</div>

			{/* Payment Method Forms */}
			<div className="mb-6">
				{/* Existing Payee Search */}
				{paymentMethod === 'existing' && (
					<div className="space-y-4">
						<div className="relative">
							<label htmlFor="payee-search" className={`block ${currentStyles.text.label} ${currentStyles.text.primary_text_colour} mb-2`}>
								Search for payee
							</label>
							<input
								id="payee-search"
								ref={searchInputRef}
								type="text"
								value={searchQuery}
								onChange={(e) => {
									setSearchQuery(e.target.value);
									setSelectedPayee(null);
								}}
								onFocus={() => setShowSuggestions(true)}
								placeholder="Start typing payee name..."
								className={`w-full px-3 py-2 border rounded-lg ${currentStyles.interactions.focus.text_field} ${isFieldPrefilled('existing_payee_search')
									? 'bg-blue-50 border-blue-300'
									: 'border-gray-300'
									}`}
								autoComplete="off"
							/>
							{isFieldPrefilled('existing_payee_search') && (
								<p className="text-xs text-blue-600 mt-1 flex items-center space-x-1">
									<svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
									</svg>
									<span>Prefilled - Please select a payee to confirm</span>
								</p>
							)}

							{/* Search Suggestions */}
							{showSuggestions && filteredPayees.length > 0 && (
								<div
									ref={suggestionsRef}
									className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
								>
									{filteredPayees.map((payee) => (
										<button
											key={payee.id}
											onClick={() => handlePayeeSelect(payee)}
											className="w-full p-3 flex items-center space-x-3 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset text-left"
										>
											<img
												src={payee.avatar}
												alt=""
												className="w-8 h-8 rounded-full object-cover"
											/>
											<span className={`${currentStyles.text.label} ${currentStyles.text.primary_text_colour}`}>{payee.name}</span>
										</button>
									))}
								</div>
							)}
						</div>

						{/* Selected Payee Display */}
						{selectedPayee && (
							<div className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
								<img
									src={selectedPayee.avatar}
									alt=""
									className="w-10 h-10 rounded-full object-cover"
								/>
								<div>
									<div className={`${currentStyles.text.notice}`}>Selected: {selectedPayee.name}</div>
									<div className={`${currentStyles.text.notice}`}>ID: {selectedPayee.id}</div>
								</div>
							</div>
						)}
					</div>
				)}

				{/* Bank Account Details */}
				{paymentMethod === 'account' && (
					<div className="space-y-4">
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div>
								<label htmlFor="bsb" className={`block mb-2 ${currentStyles.text.label} ${currentStyles.text.primary_text_colour}`}>
									BSB <span className="text-red-500">*</span>
								</label>
								<input
									id="bsb"
									type="text"
									value={bsb}
									onChange={(e) => {
										let value = e.target.value.replace(/\D/g, '');
										if (value.length > 3) {
											value = value.slice(0, 3) + '-' + value.slice(3, 6);
										}
										setBsb(value);
									}}
									placeholder="123-456"
									maxLength="7"
									className={`w-full px-3 py-2 border rounded-lg ${currentStyles.interactions.focus.text_field} ${isFieldPrefilled('bank_account', 'bsb')
										? 'bg-blue-50 border-blue-300'
										: 'border-gray-300'
										}`}
									required
								/>
							</div>

							<div>
								<label htmlFor="account-number" className={`block ${currentStyles.text.label} ${currentStyles.text.primary_text_colour} mb-2`}>
									Account Number <span className="text-red-500">*</span>
								</label>
								<input
									id="account-number"
									type="text"
									value={accountNumber}
									onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
									placeholder="123456789"
									maxLength="10"
									className={`w-full px-3 py-2 border rounded-lg ${currentStyles.interactions.focus.text_field} ${isFieldPrefilled('bank_account', 'account_number')
										? 'bg-blue-50 border-blue-300'
										: 'border-gray-300'
										}`}
									required
								/>
							</div>
						</div>

						<div>
							<label htmlFor="account-name" className={`block ${currentStyles.text.label} ${currentStyles.text.primary_text_colour} mb-2`}>
								Account Name <span className="text-red-500">*</span>
							</label>
							<input
								id="account-name"
								type="text"
								value={accountName}
								onChange={(e) => setAccountName(e.target.value)}
								placeholder="John Smith"
								className={`w-full px-3 py-2 border rounded-lg ${currentStyles.interactions.focus.text_field} ${isFieldPrefilled('bank_account', 'account_name')
									? 'bg-blue-50 border-blue-300'
									: 'border-gray-300'
									}`}
								required
							/>
						</div>
					</div>
				)}

				{/* PayID */}
				{paymentMethod === 'payid' && (
					<div>
						<label htmlFor="payid" className={`block ${currentStyles.text.label} ${currentStyles.text.primary_text_colour} mb-2`}>
							PayID <span className="text-red-500">*</span>
						</label>
						<input
							id="payid"
							type="text"
							value={payId}
							onChange={(e) => setPayId(e.target.value)}
							placeholder="john@email.com or 0412345678"
							className={`w-full px-3 py-2 border rounded-lg ${currentStyles.interactions.focus.text_field} ${isFieldPrefilled('pay_id')
								? 'bg-blue-50 border-blue-300'
								: 'border-gray-300'
								}`}
							required
						/>
						<p className="text-xs text-gray-500 mt-1">Enter email address or mobile number</p>
					</div>
				)}
			</div>

			{/* Payment Details */}
			<div className="space-y-4 mb-6">
				<div>
					<label htmlFor="amount" className={`block ${currentStyles.text.label} ${currentStyles.text.primary_text_colour} mb-2`}>
						Amount <span className="text-red-500">*</span>
					</label>
					<div className="relative">
						<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
							<span className="text-gray-500 text-lg">$</span>
						</div>
						<input
							id="amount"
							type="number"
							step="0.01"
							min="0"
							value={amount}
							onChange={(e) => {
								setAmount(e.target.value);
								setAmountError(false);
							}}
							placeholder="0.00"
							className={`w-full pl-8 pr-3 py-2 border rounded-lg ${currentStyles.interactions.focus.text_field} ${amountError
								? 'border-red-500 bg-red-50 focus:ring-red-500'
								: isFieldPrefilled('amount')
									? 'bg-blue-50 border-blue-300 focus:ring-blue-500'
									: 'border-gray-300 focus:ring-blue-500'
								}`}
							required
							aria-describedby="amount-error"
						/>
					</div>
					{amountError && (
						<p id="amount-error" className="text-red-600 text-sm mt-1" role="alert">
							Please check the amount and ensure you have sufficient funds
						</p>
					)}
				</div>

				<div>
					<label htmlFor="description" className={`block ${currentStyles.text.label} ${currentStyles.text.primary_text_colour} mb-2`}>
						Description <span className="text-red-500">*</span>
					</label>
					<input
						id="description"
						type="text"
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						placeholder="What's this payment for?"
						className={`w-full px-3 py-2 border rounded-lg ${currentStyles.interactions.focus.text_field} ${isFieldPrefilled('description')
							? 'bg-blue-50 border-blue-300'
							: 'border-gray-300'
							}`}
						required
					/>
				</div>
			</div>

			{/* Action Buttons */}
			<div className="flex flex-col sm:flex-row gap-3">
				<button
					onClick={handleSubmit}
					disabled={isProcessing}
					className={`flex-1 ${currentStyles.background_colours.accent_colour} ${currentStyles.text.accented_component_text_colour} py-3 px-4 rounded-lg font-medium hover:bg-blue-700 ${currentStyles.interactions.focus.text_field} disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2`}
				>
					{isProcessing ? (
						<>
							<svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
								<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
								<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
							</svg>
							<span>Processing Payment...</span>
						</>
					) : (
						<>
							<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
							</svg>
							<span>Confirm Payment</span>
						</>
					)}
				</button>

				<button
					onClick={() => {
						// Reset form to initial state
						if (paymentPrefill) {
							// Reset to prefilled state
							initializeFormState();
							setSelectedPayee(null); // Always reset selected payee for security
						} else {
							// Reset to empty state
							setPaymentMethod('existing');
							setSelectedPayee(null);
							setSearchQuery('');
							setAccountNumber('');
							setBsb('');
							setAccountName('');
							setPayId('');
							setAmount('');
							setDescription('');
						}
						setError('');
						setAmountError(false);
						setStatus('');
					}}
					disabled={isProcessing}
					className={`px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 ${currentStyles.interactions.focus.text_field} disabled:opacity-50 transition-all duration-200`}
				>
					{paymentPrefill ? 'Reset to Prefill' : 'Clear Form'}
				</button>
			</div>

			{/* Payment Summary */}
			{(selectedPayee || accountName || payId) && amount && (
				<div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
					<h3 className={`${currentStyles.text.label} mb-2`}>Payment Summary</h3>
					<div className="space-y-1 text-sm">
						<div className="flex justify-between">
							<span className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour}`}>To:</span>
							<span className={`${currentStyles.text.label} ${currentStyles.text.primary_text_colour}`}>
								{selectedPayee?.name || accountName || payId}
							</span>
						</div>
						<div className="flex justify-between">
							<span className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour}`}>Amount:</span>
							<span className={`${currentStyles.text.label} ${currentStyles.text.primary_text_colour}`}>${parseFloat(amount || 0).toFixed(2)}</span>
						</div>
						{description && (
							<div className="flex justify-between">
								<span className={`${currentStyles.text.subheading} ${currentStyles.text.primary_text_colour}`}>Description:</span>
								<span className={`${currentStyles.text.label} ${currentStyles.text.primary_text_colour}`}>{description}</span>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
};

export default MakePayment;