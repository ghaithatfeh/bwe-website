"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useRouter } from "@/i18n/routing";
import { type AuthMode, DEFAULT_AFTER_AUTH_PATH, PASSWORD_MIN_LENGTH, authErrorKey, normalizePhone } from "@/lib/auth";
import CodeStep from "./CodeStep";
import { ErrorMessage, PasswordField, PhoneField, inputClassName } from "./fields";

/**
 * Collect name, phone and password, then verify the number with the code
 * sent to it. The account can't sign in until the number is verified.
 */
const SignUpForm = ({
	onModeChange,
	next = DEFAULT_AFTER_AUTH_PATH,
}: {
	onModeChange: (mode: AuthMode) => void;
	/** In-site path to go to once verified, e.g. "/cart". */
	next?: string;
}) => {
	const t = useTranslations("Auth");
	const router = useRouter();

	const [step, setStep] = useState<"details" | "code">("details");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [phoneInput, setPhoneInput] = useState("");
	const [phone, setPhone] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	/**
	 * Creates the unverified account and sends the code. Calling it again for
	 * the same unverified number sends a new code. Resolves to an `Auth`
	 * message key on failure.
	 */
	const signUp = async (toPhone: string): Promise<string | null> => {
		const { data, error } = await supabase.auth.signUp({
			phone: toPhone,
			password,
			options: {
				// WhatsApp first; Twilio falls back to SMS.
				channel: "whatsapp",
				// Becomes their profile name.
				data: { first_name: firstName.trim(), last_name: lastName.trim() },
			},
		});
		if (error) return authErrorKey(error);
		// With confirmations on, Supabase doesn't reveal that a verified
		// account already uses this number: it returns a placeholder user
		// without identities and sends no code.
		if (data.user && data.user.identities?.length === 0) return "accountExists";
		return null;
	};

	const handleDetailsSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!firstName.trim() || !lastName.trim()) {
			setError(t("nameRequired"));
			return;
		}
		const normalized = normalizePhone(phoneInput);
		if (!normalized) {
			setError(t("invalidPhone"));
			return;
		}
		if (password.length < PASSWORD_MIN_LENGTH) {
			setError(t("passwordTooShort", { min: PASSWORD_MIN_LENGTH }));
			return;
		}

		setSubmitting(true);
		setError(null);
		const errorKey = await signUp(normalized);
		setSubmitting(false);

		if (errorKey) {
			setError(t(errorKey));
			return;
		}
		setPhone(normalized);
		setStep("code");
	};

	const handleVerified = async () => {
		// If this number had an earlier, never-verified sign-up, Supabase may
		// have kept that attempt's password. Make sure the one typed now is set.
		const { error } = await supabase.auth.updateUser({ password });
		if (error && error.code !== "same_password") console.error("Could not set password after sign-up:", error);
		router.replace(next);
	};

	if (step === "code") {
		return (
			<CodeStep
				phone={phone}
				resend={() => signUp(phone)}
				onVerified={handleVerified}
				onChangeNumber={() => {
					setStep("details");
					setError(null);
				}}
			/>
		);
	}

	return (
		<form onSubmit={handleDetailsSubmit} className="flex flex-col gap-4">
			<div className="flex flex-col sm:flex-row gap-4">
				<Input
					className={inputClassName}
					placeholder={t("firstName")}
					aria-label={t("firstName")}
					value={firstName}
					onChange={(e) => setFirstName(e.target.value)}
					autoComplete="given-name"
					maxLength={100}
					required
				/>
				<Input
					className={inputClassName}
					placeholder={t("lastName")}
					aria-label={t("lastName")}
					value={lastName}
					onChange={(e) => setLastName(e.target.value)}
					autoComplete="family-name"
					maxLength={100}
					required
				/>
			</div>
			<PhoneField value={phoneInput} onChange={setPhoneInput} />
			<PasswordField value={password} onChange={setPassword} label={t("password")} isNew />
			<ErrorMessage error={error} />
			<Button type="submit" variant="primary" className="h-12" disabled={submitting}>
				<span className="mt-1">{submitting ? t("sending") : t("sendCode")}</span>
			</Button>
			<p className="text-sm text-center text-gray-600">
				{t("haveAccount")}{" "}
				<button
					type="button"
					onClick={() => onModeChange("signin")}
					className="text-primary font-semibold hover:underline"
				>
					{t("signIn")}
				</button>
			</p>
		</form>
	);
};

export default SignUpForm;
