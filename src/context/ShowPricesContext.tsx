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

/** Whether prices may be displayed. Check it wherever a price is rendered. */
export const useShowPrices = () => useContext(ShowPricesContext);
