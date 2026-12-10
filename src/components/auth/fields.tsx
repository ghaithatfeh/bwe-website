"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth";

export const inputClassName = "h-12 bg-white rounded-2xl focus:border-[#ffc85b] focus-visible:ring-0";

export const ErrorMessage = ({ error }: { error: string | null }) =>
	error ? (
		<p role="alert" className="text-red-500 text-sm -mt-2 ms-1">
			{error}
		</p>
	) : null;

export const PhoneField = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
	const t = useTranslations("Auth");
	return (
		<div className="flex flex-col gap-1">
			<Input
				className={`${inputClassName} rtl:text-right`}
				type="tel"
				placeholder={t("phone")}
				aria-label={t("phone")}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				autoComplete="tel"
				dir="ltr"
				required
			/>
			<p className="text-xs text-gray-500 ms-1">{t("phoneHint")}</p>
		</div>
	);
};

/** Password input with a show/hide toggle. `isNew` adds the length hint. */
export const PasswordField = ({
	value,
	onChange,
	label,
	isNew = false,
	autoFocus,
}: {
	value: string;
	onChange: (value: string) => void;
	label: string;
	isNew?: boolean;
	autoFocus?: boolean;
}) => {
	const t = useTranslations("Auth");
	const [visible, setVisible] = useState(false);

	return (
		<div className="flex flex-col gap-1">
			<div className="relative">
				<Input
					className={`${inputClassName} pe-12`}
					type={visible ? "text" : "password"}
					placeholder={label}
					aria-label={label}
					value={value}
					onChange={(e) => onChange(e.target.value)}
					autoComplete={isNew ? "new-password" : "current-password"}
					minLength={isNew ? PASSWORD_MIN_LENGTH : undefined}
					autoFocus={autoFocus}
					required
				/>
				<button
					type="button"
					className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-primary transition-colors"
					aria-label={visible ? t("hidePassword") : t("showPassword")}
					onClick={() => setVisible((v) => !v)}
				>
					{visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
				</button>
			</div>
			{isNew && <p className="text-xs text-gray-500 ms-1">{t("passwordHint", { min: PASSWORD_MIN_LENGTH })}</p>}
		</div>
	);
};
