"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const ShowPricesContext = createContext(false);

/** Loads the dashboard's "Show prices" setting once per page load. */
export const ShowPricesProvider = ({ children }: { children: React.ReactNode }) => {
	// Hidden until the setting is known, and when it can't be loaded, so prices
	// that were turned off never flash up.
	const [showPrices, setShowPrices] = useState(false);

	useEffect(() => {
		supabase
			.from("website_settings")
			.select("show_prices")
			.single()
			.then(({ data, error }) => {
				if (error) console.error("Website settings error:", error);
				setShowPrices(data?.show_prices ?? false);
			});
	}, []);

	return <ShowPricesContext.Provider value={showPrices}>{children}</ShowPricesContext.Provider>;
};

/**
 * Whether catalog and cart prices may be displayed. Customers always see the
 * prices of orders they have placed, so those don't check it.
 */
export const useShowPrices = () => useContext(ShowPricesContext);
