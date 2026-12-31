import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { LanguageProvider } from "@/components/language-provider";
import { DEFAULT_LOCALE, getDirection } from "@/lib/i18n/utils";
import { getRequestLocale, loadServerMessages } from "@/lib/i18n/server";
import { sidebarBootstrapScript } from "@/components/sidebar-state-utils";
import { themeBootstrapScript } from "@/components/theme-utils";
import { getHomeBranding } from "./home-server-utils";
import "./globals.css";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

// Colours are the --background tokens in globals.css (light #f6f8fc, dark #202124).
// viewportFit "cover" lets the shell reach the notch and home indicator; the env(safe-area-inset-*) padding keeps content clear of them.
export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "#f6f8fc" },
		{ media: "(prefers-color-scheme: dark)", color: "#202124" },
	],
	viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
	const { appName } = await getHomeBranding();
	const title = appName === "Mail" ? "Mail by Shah Dhairya | Email Workspace" : appName;
	const description = "Mail by Shah Dhairya is an independent email workspace for your email, custom domains and everyday communication.";
	return {
		metadataBase: new URL("https://mail.shahdhairyah.in"),
		title,
		description,
		applicationName: "Mail by Shah Dhairya",
		keywords: [
			"Mail by Shah Dhairya",
			"Mailer by Shah Dhairya",
			"Shah Dhairya Mail",
			"Dhairya Shah Mail",
			"Shah Dhairya",
			"Dhairya Shah",
			"email workspace",
			"custom domain email",
		],
		alternates: { canonical: "/" },
		openGraph: {
			type: "website",
			url: "https://mail.shahdhairyah.in/",
			siteName: "Mail by Shah Dhairya",
			title,
			description,
		},
		twitter: { card: "summary", title, description },
		icons: { icon: "/api/branding/icon?v=2", apple: "/apple-touch-icon.png" },
		appleWebApp: {
			capable: true,
			title: appName,
			statusBarStyle: "default",
		},
		robots: {
			index: true,
			follow: true,
			googleBot: {
				index: true,
				follow: true,
				"max-image-preview": "large",
				"max-snippet": -1,
				"max-video-preview": -1,
			},
		},
	};
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	const locale = await getRequestLocale();
	const messages = locale === DEFAULT_LOCALE ? undefined : await loadServerMessages(locale);
	const branding = await getHomeBranding();
	return (
		<html lang={locale} dir={getDirection(locale)} data-remote-image-proxy="enabled" suppressHydrationWarning>
			<head>
				<link rel="manifest" href="/manifest.webmanifest" />
				<meta name="mobile-web-app-capable" content="yes" />
				<script dangerouslySetInnerHTML={{ __html: sidebarBootstrapScript }} />
				<script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
				<script dangerouslySetInnerHTML={{ __html: "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__mailInstallPrompt=e;});window.addEventListener('appinstalled',function(){window.__mailInstallPrompt=null;});" }} />
				<link rel="icon" href="/api/branding/icon?v=2"></link>
			</head>
			<body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
				<LanguageProvider initialLocale={locale} initialMessages={messages}><Providers initialBranding={branding}>{children}</Providers></LanguageProvider>
			</body>
		</html>
	);
}
