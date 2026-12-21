"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { OTP_LENGTH, OTP_RESEND_SECONDS, authErrorKey } from "@/lib/auth";
import { ErrorMessage, inputClassName } from "./fields";

/**
 * Enter the code sent to the phone. Rendered right after a code was sent, so
 * the resend countdown starts on mount. Once the code is verified the user
 * is signed in and `onVerified` runs.
 */
const CodeStep = ({
	phone,
	resend,
	onVerified,
	onChangeNumber,
}: {
	phone: string;
	/** Sends a new code; resolves to an `Auth` message key on failure. */
	resend: () => Promise<string | null>;
	onVerified: () => void | Promise<void>;
	onChangeNumber: () => void;
}) => {
	const t = useTranslations("Auth");
	const [code, setCode] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [resendIn, setResendIn] = useState(OTP_RESEND_SECONDS);

	useEffect(() => {
		if (resendIn <= 0) return;
		const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
		return () => clearTimeout(timer);
	}, [resendIn]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (code.length !== OTP_LENGTH) {
			setError(t("invalidCode"));
			return;
		}

		setSubmitting(true);
		setError(null);
		const { error } = await supabase.auth.verifyOtp({ phone, token: code, type: "sms" });
		if (error) {
			setSubmitting(false);
			const key = authErrorKey(error);
			setError(t(key === "genericError" ? "invalidCode" : key));
			return;
		}
		await onVerified();
		setSubmitting(false);
	};

	const handleResend = async () => {
		setSubmitting(true);
		setError(null);
		const errorKey = await resend();
		setSubmitting(false);
		if (errorKey) setError(t(errorKey));
		else {
			setCode("");
			setResendIn(OTP_RESEND_SECONDS);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="flex flex-col gap-4">
			<p className="text-[#333333] text-center">
				{t.rich("codeSentTo", {
					phone: () => (
						<span dir="ltr" className="font-semibold whitespace-nowrap">
							{phone}
						</span>
					),
				})}
			</p>
			<Input
				className={`${inputClassName} text-center text-2xl tracking-[0.5em]`}
				placeholder={"•".repeat(OTP_LENGTH)}
				aria-label={t("code")}
				value={code}
				onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
				inputMode="numeric"
				autoComplete="one-time-code"
				dir="ltr"
				autoFocus
			/>
			<ErrorMessage error={error} />
			<Button type="submit" variant="primary" className="h-12" disabled={submitting}>
				{submitting ? t("verifying") : t("verify")}
			</Button>
			<div className="flex items-center justify-between text-sm">
				<button
					type="button"
					className="text-gray-600 hover:text-primary transition-colors"
					onClick={onChangeNumber}
				>
					{t("changeNumber")}
				</button>
				<button
					type="button"
					className="text-primary disabled:text-gray-400 transition-colors"
					disabled={resendIn > 0 || submitting}
					onClick={handleResend}
				>
					{resendIn > 0 ? t("resendIn", { seconds: resendIn }) : t("resend")}
				</button>
			</div>
		</form>
	);
};

export default CodeStep;
