import './misc_windows.css';
import MiniTransactionHistory from './MiniTransactionHistory.jsx';

const Comparison = () => {
	return (
		<>
			<div className="background">
				<h1>Compare Changes</h1>
				<div className="container"><h2>Current</h2><h2>With Changes</h2></div>
				<div className="container">
					<MiniTransactionHistory styleOffset={-1} />
					<MiniTransactionHistory styleOffset={0} />
				</div>
			</div>
		</>
	);
}
export default Comparison;
