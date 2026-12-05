"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { LocaleSwitcher } from "@/components/i18n/LocaleSwitcher";
import { Eye, EyeOff, LoaderIcon } from "lucide-react";
import { useLogin } from "@/features/auth/hooks";
import { loginSchema, LoginFormData } from "@/features/auth/validations/login";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";

export default function LoginPage() {
	const { login } = useLogin();
	const { locale } = useLocale();
	const { t } = useTranslation(locale);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [obscure, setObscure] = useState(true);
	const [sessionExpired, setSessionExpired] = useState(false);

	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		if (params.get("expired") !== "1") return;

		setSessionExpired(true);

		// Keep the `from` return path but drop the one-shot notice flag so a
		// refresh does not show the same message again.
		params.delete("expired");
		const query = params.toString();
		window.history.replaceState(
			null,
			"",
			`${window.location.pathname}${query ? `?${query}` : ""}`,
		);
	}, []);

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<LoginFormData>({
		resolver: zodResolver(loginSchema),
	});

	const onSubmit = async (data: LoginFormData) => {
		try {
			setError(null);
			setLoading(true);
			await login(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Login failed");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="relative flex min-h-[100dvh] flex-col bg-foreground font-dm-sans md:min-h-screen md:items-center md:justify-center md:bg-[#191919]">
			{/* Desktop illustration */}
			<div className="relative hidden h-[40vh] w-full md:block">
				<Image
					src="/login-banner.png"
					alt="Background"
					width={1580}
					height={800}
					className="absolute inset-0 w-full h-full -top-16 object-cover"
				/>
			</div>

			{/* Mobile: banner illustration cropped behind the dark logo. The image
			    is zoomed from its top edge so only the light-brown sky area sits
			    behind the mark, and a soft cream plate keeps it legible. */}
			<div className="relative flex h-[20dvh] min-h-[120px] w-full shrink-0 items-center justify-center overflow-hidden bg-foreground md:hidden">
				<Image
					src="/login-banner.png"
					alt=""
					fill
					sizes="100vw"
					className="origin-top scale-[1.7] object-cover object-top"
					priority
				/>
				<div
					aria-hidden="true"
					className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,222,179,0.92)_0%,rgba(245,222,179,0.6)_45%,rgba(245,222,179,0.12)_78%)]"
				/>
				<Image
					src="/logo.svg"
					alt="Guọnọ Logo"
					width={176}
					height={50}
					className="relative z-10 h-auto w-[176px] object-contain"
					priority
					unoptimized
				/>
			</div>

			{/* Form panel: only the top corners are rounded and it overlaps the
			    brown band slightly, so it reads as layered on top of it. */}
			<div className="relative z-50 -mt-3 flex w-full flex-1 flex-col items-center overflow-y-auto rounded-t-[28px] bg-[#181920] px-5 pt-8 pb-[max(2.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_rgba(0,0,0,0.28)] md:-mt-[16vh] md:max-w-2xl md:overflow-visible md:rounded-2xl md:bg-transparent md:px-0 md:pt-0 md:pb-0 md:shadow-none">
				<Image
					src="/logo.svg"
					alt="Guọnọ Logo"
					width={200}
					height={56}
					className="hidden object-contain mb-14 -mt-24 md:block"
					priority
					unoptimized
				/>
				<div className="w-full text-center md:rounded-2xl md:bg-[#181920] md:py-10 md:px-10 md:shadow-lg">
					<div className="mb-4 flex w-full justify-end">
						<LocaleSwitcher variant="login" />
					</div>
					<h2 className="text-2xl font-semibold text-white mb-2">
						{t("login.welcome")}
					</h2>
					<p className="text-gray-400 mb-8">{t("login.description")}</p>

					{sessionExpired && !error && (
						<div
							role="status"
							className="mb-6 w-full rounded-lg border border-[#ffe6b0]/30 bg-[#ffe6b0]/10 px-4 py-3 text-left text-sm text-[#ffe6b0]"
						>
							{t("login.sessionExpired")}
						</div>
					)}

					{error && (
						<ErrorMessage
							message={error}
							className="mb-6"
							onRetry={() => setError(null)}
						/>
					)}

					<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
						<div className="flex flex-col items-start gap-2">
							<input
								{...register("identifier")}
								id="identifier"
								type="text"
								placeholder={t("login.emailPlaceholder")}
								className="input"
							/>
							{errors.identifier && (
								<p className="mt-1 text-sm text-red-400">
									{errors.identifier.message}
								</p>
							)}
						</div>

						<div className="flex flex-col items-start gap-2 relative">
							<input
								{...register("password")}
								id="password"
								type={obscure ? "password" : "text"}
								placeholder={t("login.passwordPlaceholder")}
								className="input"
							/>

							{obscure ? (
								<EyeOff
									className="absolute right-4 top-3 cursor-pointer"
									strokeWidth={1.3}
									onClick={() => setObscure(!obscure)}
								/>
							) : (
								<Eye
									className="absolute right-4 top-3 cursor-pointer"
									strokeWidth={1.3}
									onClick={() => setObscure(!obscure)}
								/>
							)}

							{errors.password && (
								<p className="mt-1 text-sm text-red-400">
									{errors.password.message}
								</p>
							)}
						</div>

						<div className="flex justify-end">
							<Link
								href="/forgot-password"
								className="text-sm text-[#F5DEB3] hover:text-[#ffe6b0] transition-colors"
							>
								{t("login.forgotPassword")}
							</Link>
						</div>

						<button
							type="submit"
							className="primary-btn flex justify-center items-center w-full mt-4"
							disabled={loading}
						>
							{loading ? (
								<>
									<LoaderIcon
										size="24"
										className="mr-2 self-center animate-spin text-primary-bg"
									/>
								</>
							) : (
								t("login.button")
							)}
						</button>
					</form>
				</div>
			</div>
		</div>
	);
}
