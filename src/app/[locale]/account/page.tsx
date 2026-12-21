"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "motion/react";
import AuthLayout from "@/components/auth/AuthLayout";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import SignInForm from "@/components/auth/SignInForm";
import SignUpForm from "@/components/auth/SignUpForm";
import SocialLogin from "@/components/auth/SocialLogin";
import useSession from "@/hooks/useSession";
import { useRouter } from "@/i18n/routing";
import { type AuthMode, DEFAULT_AFTER_AUTH_PATH, safeNextPath } from "@/lib/auth";

const TITLES = { signin: "signIn", signup: "signUp", forgot: "resetPassword" } as const;
const SUBTITLES = { signin: "signInSubtitle", signup: "signUpSubtitle", forgot: "resetPasswordSubtitle" } as const;

const AccountPage = () => {
	const t = useTranslations("Auth");
	const router = useRouter();
	const { user } = useSession();
	const [mode, setMode] = useState<AuthMode>("signin");
	const [next, setNext] = useState(DEFAULT_AFTER_AUTH_PATH);

	// Read from window instead of useSearchParams, which would need a
	// Suspense boundary in the static export.
	useEffect(() => {
		setNext(safeNextPath(new URLSearchParams(window.location.search).get("next")));
	}, []);

	// Verifying the reset code signs the user in, but they still have to
	// choose a new password, so the reset form redirects by itself.
	useEffect(() => {
		if (user && mode !== "forgot") router.replace(next);
	}, [user, mode, router, next]);

	return (
		<AuthLayout title={t(TITLES[mode])}>
			<AnimatePresence mode="wait" initial={false}>
				<motion.div
					key={mode}
					initial={{ opacity: 0, y: 12 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: -12 }}
					transition={{ duration: 0.2, ease: "easeOut" }}
					className="flex flex-col gap-8"
				>
					<p className="font-['Baloo_Bhaina_2',Helvetica] text-[#333333] text-base leading-6 text-center">
						{t(SUBTITLES[mode])}
					</p>
					{mode === "signin" && <SignInForm onModeChange={setMode} next={next} />}
					{mode === "signup" && <SignUpForm onModeChange={setMode} next={next} />}
					{mode === "forgot" && <ForgotPasswordForm onModeChange={setMode} next={next} />}
				</motion.div>
			</AnimatePresence>
			{mode !== "forgot" && <SocialLogin next={next} />}
		</AuthLayout>
	);
};

export default AccountPage;
