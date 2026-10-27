import MakePayment from '../components/MakePayment.jsx';
import QuickActions from '../components/QuickActions.jsx';
import { useLayout } from '../contexts/LayoutContext.jsx';

const PaymentsPage = () => {
	const { layout } = useLayout();
	return (
		<>
		{layout.payments_page.make_payment_top && (
			<div className="space-y-8">
				<MakePayment styleOffset={0}></MakePayment>
				<QuickActions styleOffset={0}></QuickActions>
			</div>
		)}
		{layout.payments_page.quick_actions_top && (
			<div className="space-y-8">
				<QuickActions styleOffset={0}></QuickActions>
				<MakePayment styleOffset={0}></MakePayment>
			</div>
		)}
		</>
	)

};
export default PaymentsPage;