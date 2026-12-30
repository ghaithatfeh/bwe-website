"use client";

import { useLocale, useTranslations } from "next-intl";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useShowPrices } from "@/context/ShowPricesContext";
import { getColorName, getColorSwatchStyle, normalizeColors } from "@/lib/colors";
import type { OrderWithItems } from "@/lib/orders";
import { formatPrice } from "@/lib/price";

interface OrderDetailsDialogProps {
	order: OrderWithItems;
	/** The order's date, already formatted for the current locale. */
	date: string;
}

/** "Show details" button that opens an order's items, and prices unless they are hidden. */
const OrderDetailsDialog = ({ order, date }: OrderDetailsDialogProps) => {
	const t = useTranslations("Cart");
	const locale = useLocale() as "en" | "ar" | "fr";
	const showPrices = useShowPrices();
	const orderNumber = t("orderNumber", { id: order.id });

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant="outline" className="ms-auto rounded-full" aria-label={`${t("showDetails")}, ${orderNumber}`}>
					{t("showDetails")}
				</Button>
			</DialogTrigger>
			{/* Only the item list scrolls, so the total stays in view. */}
			<DialogContent className="flex flex-col max-w-lg max-h-[90vh] bg-[#fffcf5] rounded-3xl">
				<DialogHeader className="pe-10 text-start sm:text-start">
					<DialogTitle className="text-xl font-bold text-[#333333] leading-tight">{orderNumber}</DialogTitle>
					<DialogDescription>{date}</DialogDescription>
				</DialogHeader>
				<ul className="flex-1 min-h-0 overflow-y-auto flex flex-col divide-y border-y">
					{order.order_items.map((item) => {
						const [color] = normalizeColors(item.color ? [item.color] : []);
						return (
							<li key={item.id} className="flex gap-3 py-3">
								{item.image_url ? (
									<img src={item.image_url} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
								) : (
									<div className="w-14 h-14 rounded-xl shrink-0 bg-gray-100" />
								)}
								<div className="flex-1 min-w-0 flex flex-col gap-0.5 text-sm text-[#6B7280]">
									<div className="flex items-start justify-between gap-3">
										<p className="min-w-0 font-semibold text-[#333333] leading-tight">{item[`title_${locale}`]}</p>
										{showPrices && (
											<p className="shrink-0 font-semibold text-[#232B55]">
												{item.unit_price != null
													? formatPrice(item.unit_price * item.quantity, locale)
													: t("priceToConfirm")}
											</p>
										)}
									</div>
									<p className="text-xs text-[#DC2626] font-medium">{item.product_code}</p>
									{color && (
										<p className="flex items-center gap-2">
											<span
												className="w-4 h-4 rounded-full border shadow-sm"
												style={getColorSwatchStyle(color.value)}
											/>
											{getColorName(color, locale)}
										</p>
									)}
									<p>
										{t("boxesCount", { count: item.quantity })}
										{showPrices &&
											item.unit_price != null &&
											` × ${t("pricePerBox", { price: formatPrice(item.unit_price, locale) })}`}
									</p>
									<p className="text-xs">{t("pcsPerBox", { count: item.quantity_box })}</p>
								</div>
							</li>
						);
					})}
				</ul>
				{showPrices && (
					<p className="flex items-center justify-between gap-2 font-bold text-[#232B55]">
						<span className="text-[#333333]">{t("total")}</span>
						{order.total != null ? formatPrice(order.total, locale) : t("priceToConfirm")}
					</p>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default OrderDetailsDialog;
