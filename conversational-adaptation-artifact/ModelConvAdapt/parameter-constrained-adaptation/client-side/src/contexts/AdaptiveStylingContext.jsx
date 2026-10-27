import { createContext, useContext, useState } from 'react';

const AdaptiveStylingContext = createContext();

export const AdapStyleProvider = ({ children }) => {
    const [currentStylesHistory, setCurrentStylesHistory] = useState([
        {
            text: {
                title: "text-2xl font-bold",
                heading: "text-xl font-semibold",
                subheading: "text-sm",
                paragraph: "text-sm",
                label: "text-sm font-medium",
                footer: "text-sm",
                links: "text-sm font-medium text-blue-500",
                primary_text_colour: "text-gray-900",
                accented_component_text_colour: "text-white",
                positive_or_incoming_funds_colour: "text-green-600",
                negative_or_outgoing_funds_colour: " text-red-600",
                notice: "text-sm text-blue-600"
            },
            background_colours: {
                accent_colour: "bg-blue-600",
                primary_colour: "bg-white",
                positive_colour: "bg-green-500",
                negative_colour: "bg-red-500",
                payment_status: {
                    received: "bg-green-100 text-green-800 border-green-200",
                    paid: "bg-blue-100 text-blue-800 border-blue-200",
                    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
                    default: "bg-gray-100 text-gray-800 border-gray-200"
                },
            },
            interactions: {
                hover: {
                    table: "hover:bg-gray-50 transition-colors duration-150",
                    links: "hover:text-blue-700 transition-colors duration-150",
                    buttons: "hover:bg-blue-700 transition-colors"
                },
                option_selection: {
                    selected: "border-blue-500 bg-blue-50 ring-2 ring-blue-200",
                    unselected: "border-gray-200 hover:border-gray-300",
                },
                focus: {
                    text_field: "focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                }
            },
            images: {
                avatars: "h-10 w-10 rounded-full object-cover ring-2 ring-white shadow-sm"
            },
            container: {
                large_component_container: "rounded-xl shadow-sm border border-gray-100 p-6"
            }
        }
    ]);

    const addNewStyle = (newStyle) => {
        setCurrentStylesHistory([...currentStylesHistory, newStyle]);
        return;
    };

    const removeLatestStyle = () => {
        setCurrentStylesHistory(currentStylesHistory.slice(0, -1));
    }

    //removes the noToRemove most recent styles, excluding the latest one
    // e.g. ... A A B B A to ... A A A (where A is accepted and B is one where further modifications were asked for)
    const removeNoOfStyles = (noToRemove) => {
        const updatedStyles = [
            ...currentStylesHistory.slice(0, currentStylesHistory.length - noToRemove - 1),
            currentStylesHistory[currentStylesHistory.length - 1]
        ];
        setCurrentStylesHistory(updatedStyles);
    }

    // version is revision to revert to
    const revertStyle = (version) => {
        console.log(version);
        setCurrentStylesHistory(currentStylesHistory.slice(0, version + 1));
    }

    return (
        <AdaptiveStylingContext.Provider value={{ currentStylesHistory: currentStylesHistory, addNewStyle, removeLatestStyle, removeNoOfStyles, revertStyle }}>
    {children}
    </AdaptiveStylingContext.Provider>
    );
};

export const useCurrentStyles = () => useContext(AdaptiveStylingContext);
