"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useRouter } from "@/i18n/routing";
import { type AuthMode, DEFAULT_AFTER_AUTH_PATH, PASSWORD_MIN_LENGTH, authErrorKey, normalizePhone } from "@/lib/auth";
import CodeStep from "./CodeStep";
import { ErrorMessage, PasswordField, PhoneField } from "./fields";

/**
 * Phone → code → new password. Verifying the code signs the user
 * in, which lets them set the password. Also how accounts created before
 * passwords existed get one.
 */
const ForgotPasswordForm = ({
	onModeChange,
	next = DEFAULT_AFTER_AUTH_PATH,
}: {
	onModeChange: (mode: AuthMode) => void;
	/** In-site path to go to once the password is set, e.g. "/cart". */
	next?: string;
}) => {
	const t = useTranslations("Auth");
	const router = useRouter();

	const [step, setStep] = useState<"phone" | "code" | "password">("phone");
	const [phoneInput, setPhoneInput] = useState("");
	const [phone, setPhone] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	/** Resolves to an `Auth` message key on failure. */
	const sendCode = async (toPhone: string): Promise<string | null> => {
		const { error } = await supabase.auth.signInWithOtp({
			phone: toPhone,
			// WhatsApp first; Twilio falls back to SMS.
			options: { channel: "whatsapp", shouldCreateUser: false },
		});
		return error ? authErrorKey(error) : null;
	};

	const handlePhoneSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const normalized = normalizePhone(phoneInput);
		if (!normalized) {
			setError(t("invalidPhone"));
			return;
		}

		setSubmitting(true);
		setError(null);
		const errorKey = await sendCode(normalized);
		setSubmitting(false);

		if (errorKey) {
			setError(t(errorKey));
			return;
		}
		setPhone(normalized);
		setStep("code");
	};

	const handlePasswordSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (password.length < PASSWORD_MIN_LENGTH) {
			setError(t("passwordTooShort", { min: PASSWORD_MIN_LENGTH }));
			return;
		}

		setSubmitting(true);
		setError(null);
		const { error } = await supabase.auth.updateUser({ password });
		setSubmitting(false);

		if (error) {
			setError(t(authErrorKey(error)));
			return;
		}
		toast.success(t("passwordUpdated"));
		router.replace(next);
	};

	if (step === "code") {
		return (
			<CodeStep
				phone={phone}
				resend={() => sendCode(phone)}
				onVerified={() => {
					setError(null);
					setStep("password");
				}}
				onChangeNumber={() => {
					setStep("phone");
					setError(null);
				}}
			/>
		);
	}

	if (step === "password") {
		return (
			<form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4">
				<p className="text-[#333333] text-center">{t("chooseNewPassword")}</p>
				<PasswordField value={password} onChange={setPassword} label={t("newPassword")} isNew autoFocus />
				<ErrorMessage error={error} />
				<Button type="submit" variant="primary" className="h-12" disabled={submitting}>
					{submitting ? t("saving") : t("savePassword")}
				</Button>
			</form>
		);
	}

	return (
		<form onSubmit={handlePhoneSubmit} className="flex flex-col gap-4">
			<PhoneField value={phoneInput} onChange={setPhoneInput} />
			<ErrorMessage error={error} />
			<Button type="submit" variant="primary" className="h-12" disabled={submitting}>
				<span className="mt-1">{submitting ? t("sending") : t("sendCode")}</span>
			</Button>
			<button
				type="button"
				onClick={() => onModeChange("signin")}
				className="text-sm text-center text-primary font-semibold hover:underline"
			>
				{t("backToSignIn")}
			</button>
		</form>
	);
};

export default ForgotPasswordForm;
