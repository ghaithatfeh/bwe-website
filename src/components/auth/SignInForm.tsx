"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useRouter } from "@/i18n/routing";
import { type AuthMode, DEFAULT_AFTER_AUTH_PATH, authErrorKey, normalizePhone } from "@/lib/auth";
import { ErrorMessage, PasswordField, PhoneField } from "./fields";

/** Phone + password. No WhatsApp code: that is only for sign-up and resets. */
const SignInForm = ({
	onModeChange,
	next = DEFAULT_AFTER_AUTH_PATH,
}: {
	onModeChange: (mode: AuthMode) => void;
	/** In-site path to go to once signed in, e.g. "/cart". */
	next?: string;
}) => {
	const t = useTranslations("Auth");
	const router = useRouter();

	const [phoneInput, setPhoneInput] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const phone = normalizePhone(phoneInput);
		if (!phone) {
			setError(t("invalidPhone"));
			return;
		}

		setSubmitting(true);
		setError(null);
		const { error } = await supabase.auth.signInWithPassword({ phone, password });
		setSubmitting(false);

		if (error) {
			setError(t(authErrorKey(error)));
			return;
		}
		router.replace(next);
	};

	return (
		<form onSubmit={handleSubmit} className="flex flex-col gap-4">
			<PhoneField value={phoneInput} onChange={setPhoneInput} />
			<div className="flex flex-col gap-2">
				<PasswordField value={password} onChange={setPassword} label={t("password")} />
				<button
					type="button"
					onClick={() => onModeChange("forgot")}
					className="self-end text-sm text-primary hover:underline"
				>
					{t("forgotPassword")}
				</button>
			</div>
			<ErrorMessage error={error} />
			<Button type="submit" variant="primary" className="h-12" disabled={submitting}>
				{submitting ? t("signingIn") : t("signIn")}
			</Button>
			<p className="text-sm text-center text-gray-600">
				{t("noAccount")}{" "}
				<button
					type="button"
					onClick={() => onModeChange("signup")}
					className="text-primary font-semibold hover:underline"
				>
					{t("signUp")}
				</button>
			</p>
		</form>
	);
};

export default SignInForm;
