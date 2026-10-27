import React, { useState } from 'react';
import { Home as HomeIcon, CreditCard, Send, LogOut } from 'lucide-react';
import PaymentsPage from './PaymentPage.jsx';
import Dashboard from './Dashboard.jsx';
import AccountsPage from './AccountsPage.jsx';
import AccessibilityChatbot from "../components/AccessibilityChatbot.jsx";
import { PaymentPrefillProvider } from '../contexts/PaymentPrefillContext.jsx'
import { useLayout } from '../contexts/LayoutContext.jsx';
import StyleHistory from '../components/StyleHistory.jsx';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext.jsx';
import AnalysisPanel from "../components/AnalysisPanel.jsx";
import { AnalysisProvider } from '../contexts/AnalysisContext.jsx';

const Home = ({ styleOffset }) => {
    const [currentPage, setCurrentPage] = useState('home');
    const { layout } = useLayout();
    const { currentStylesHistory } = useCurrentStyles();
    var index = currentStylesHistory.length - 1;
    var styleOffsetindex = parseInt(styleOffset);
    if ((index + styleOffsetindex) < 0) {
        styleOffsetindex = 0
    }
    var currentStyles = currentStylesHistory[index + styleOffsetindex];

    const NavigationItems = ({ isSideBar = false, closeNav = () => { } }) => {
        const navItems = [
            { id: 'home', label: 'Home', icon: HomeIcon },
            { id: 'accounts', label: 'Accounts', icon: CreditCard },
            { id: 'payments', label: 'Payments', icon: Send },
            { id: 'logout', label: 'Log Out', icon: LogOut }
        ];

        return (
            <>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => {
                                if (item.id !== 'logout') {
                                    setCurrentPage(item.id);
                                }
                                if (isSideBar) closeNav();
                            }}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${currentPage === item.id
                                    ? `bg-white text-blue-600 shadow-lg`
                                    : `${currentStyles.text.accented_component_text_colour} hover:bg-gray-100 hover:text-gray-900`
                                } ${isSideBar ? 'w-full justify-start' : ''}`}
                        >
                            <Icon size={20} />
                            <span className={isSideBar ? '' : 'hidden sm:inline'}>{item.label}</span>
                        </button>
                    );
                })}
            </>
        );
    };

    return (
        <PaymentPrefillProvider>
      <AnalysisProvider>
            <div className="min-h-screen bg-gray-50 flex">
                {/* Side Navigation - Always visible when sideNavOpen is true */}
                {layout.nav_bar.side && (
                    <div className={`${currentStyles.background_colours.accent_colour} border-gray-200 px-6 py-4 shadow-sm`}>
                        <div className="mb-8">
                            <div className={`${currentStyles.text.title} ${currentStyles.text.accented_component_text_colour}`}>Adaptive Bank</div> 
                        </div>

                        <div className="space-y-2">
                            <NavigationItems isSidebar={true} />
                        </div>
                    </div>
                )}

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col">
                    {/* Top Navigation - Only visible when nav bar top is true */}
                    {layout.nav_bar.top && (
                        <nav className={`${currentStyles.background_colours.accent_colour} border-gray-200 px-6 py-4 shadow-sm`}> 
                            <div className="flex items-center justify-between">
                                <div className={`${currentStyles.text.title} ${currentStyles.text.accented_component_text_colour}`}>Adaptive Bank</div>

                                <div className="flex items-center gap-2">
                                    <NavigationItems isSidebar={layout.nav_bar.side} />
                                </div>
                            </div>
                        </nav>
                    )}

                    {/* Main Content */}
                    <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
                        {currentPage === 'home' && (<><Dashboard /><div className="mt-8"><AnalysisPanel /></div></>)}
                        {currentPage === 'accounts' && <AccountsPage />}
                        {currentPage === 'payments' && <PaymentsPage />}
                    </main>
                </div>
                <StyleHistory styleOffset={0}></StyleHistory>
                <AccessibilityChatbot styleOffset={0}></AccessibilityChatbot>
            </div>
              </AnalysisProvider>
        </PaymentPrefillProvider>
    );
};

export default Home;