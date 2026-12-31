"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ImagePlus, LockKeyhole, Palette } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { useBranding } from "@/components/branding-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BRANDING_ICON_ACCEPT, saveBranding } from "./utils";

const MAX_ICON_SIZE = 2 * 1024 * 1024;
const ALLOWED_ICON_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export default function BrandingPage() {
	const { t } = useLanguage();
	const branding = useBranding();
	const [appName, setAppName] = useState(branding.appName);
	const [icon, setIcon] = useState<File | null>(null);
	const [preview, setPreview] = useState<string | null>(null);
	const [status, setStatus] = useState<string | null>(null);
	const [statusKind, setStatusKind] = useState<"success" | "error" | "info">("info");
	const [saving, setSaving] = useState(false);
	const [dragging, setDragging] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const previewRef = useRef<string | null>(null);

	useEffect(() => {
		setAppName(branding.appName);
	}, [branding.appName]);

	useEffect(() => () => {
		if (previewRef.current) URL.revokeObjectURL(previewRef.current);
	}, []);

	const iconUrl = preview ?? branding.iconUrl;
	const normalizedName = appName.trim();
	const hasChanges = normalizedName !== branding.appName || icon !== null;

	function setStatusMessage(message: string, kind: "success" | "error" | "info" = "info") {
		setStatus(message);
		setStatusKind(kind);
	}

	function releasePreview() {
		if (previewRef.current) URL.revokeObjectURL(previewRef.current);
		previewRef.current = null;
		setPreview(null);
	}

	function pickIcon(file: File | null) {
		if (!file) return;
		if (!ALLOWED_ICON_TYPES.includes(file.type)) {
			setStatusMessage("Choose a PNG, JPEG, WebP, or GIF image.", "error");
			return;
		}
		if (file.size > MAX_ICON_SIZE) {
			setStatusMessage("The icon must be 2 MB or smaller.", "error");
			return;
		}
		releasePreview();
		const objectUrl = URL.createObjectURL(file);
		previewRef.current = objectUrl;
		setPreview(objectUrl);
		setIcon(file);
		setStatusMessage("New icon selected. Save to publish this identity.", "info");
	}

	function handleDrop(event: DragEvent<HTMLButtonElement>) {
		event.preventDefault();
		setDragging(false);
		pickIcon(event.dataTransfer.files?.[0] ?? null);
	}

	function resetDraft() {
		setAppName(branding.appName);
		setIcon(null);
		releasePreview();
		if (inputRef.current) inputRef.current.value = "";
		setStatusMessage("Draft changes discarded.", "info");
	}

	async function copyIconUrl() {
		try {
			const url = new URL(branding.iconUrl, window.location.origin).toString();
			await navigator.clipboard.writeText(url);
			setStatusMessage("Saved icon URL copied to clipboard.", "success");
		} catch {
			setStatusMessage("Clipboard access is unavailable in this browser.", "error");
		}
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!normalizedName || normalizedName.length > 60) {
			setStatusMessage("Enter an app name between 1 and 60 characters.", "error");
			return;
		}
		if (!hasChanges) {
			setStatusMessage("Your saved branding is already up to date.", "info");
			return;
		}

		setSaving(true);
		setStatus(null);
		try {
			await saveBranding(normalizedName, icon);
			await branding.refreshBranding();
			setIcon(null);
			releasePreview();
			if (inputRef.current) inputRef.current.value = "";
			setStatusMessage("Workspace branding saved and refreshed.", "success");
		} catch (error) {
			setStatusMessage(error instanceof Error ? error.message : t("branding.saveFailed"), "error");
		} finally {
			setSaving(false);
		}
	}

	if (!branding.canCustomizeBranding) {
		return (
			<div data-admin-workspace="branding" className="min-w-0 space-y-6 pb-6">
				<header className="rounded-3xl border border-line bg-linear-to-br from-accent-tint via-surface to-surface px-5 py-6 sm:px-8 sm:py-8">
					<p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-accent-strong"><Palette className="h-4 w-4" aria-hidden="true" />Workspace identity</p>
					<h1 className="text-3xl font-semibold tracking-tight text-fg md:text-4xl">{t("branding.title")}</h1>
					<p className="mt-2 max-w-2xl text-sm leading-6 text-fg-muted">{t("branding.proOnly")}</p>
				</header>
				<Card className="rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-6">
					<CardHeader className="py-0">
						<CardTitle className="flex items-center gap-2"><LockKeyhole className="h-5 w-5" />{t("branding.licenseRequired")}</CardTitle>
						<CardDescription>{t("branding.originalNote")}</CardDescription>
					</CardHeader>
					<CardContent className="pt-6">
						<Button asChild><Link href="/licenses">{t("license.view")}<ArrowRight className="h-4 w-4" /></Link></Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div data-admin-workspace="branding" className="min-w-0 space-y-6 pb-6">
			<header className="flex flex-wrap items-end justify-between gap-5 rounded-3xl border border-line bg-linear-to-br from-accent-tint via-surface to-surface px-5 py-6 sm:px-8 sm:py-8">
				<div className="min-w-0 flex-1">
					<p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-accent-strong"><Palette className="h-4 w-4" aria-hidden="true" />Brand studio</p>
					<h1 className="text-3xl font-semibold tracking-tight text-fg md:text-4xl">{t("branding.title")}</h1>
					<p className="mt-2 max-w-2xl text-sm leading-6 text-fg-muted">Set the name and app icon that identify your Mail workspace. Preview every change before publishing it.</p>
				</div>
				<div className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-xs font-medium text-fg-secondary">
					<span className="h-2 w-2 rounded-full bg-success-tint" />
					{hasChanges ? "Draft changes" : "Using saved identity"}
				</div>
			</header>

			<div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] xl:items-start">
				<Card className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
					<CardHeader className="border-b border-line px-5 py-5 sm:px-6">
						<CardTitle className="flex items-center gap-2"><Palette className="h-5 w-5 text-accent" />Identity settings</CardTitle>
						<CardDescription>Changes are applied across the workspace after you save.</CardDescription>
					</CardHeader>
					<CardContent className="p-5 sm:p-6">
						<form onSubmit={submit} className="space-y-6">
							<div className="space-y-2">
								<div className="flex items-center justify-between gap-3">
									<Label htmlFor="appName">Workspace name</Label>
									<span className="text-xs tabular-nums text-fg-muted">{appName.length}/60</span>
								</div>
								<Input id="appName" value={appName} maxLength={60} onChange={(event) => setAppName(event.target.value)} placeholder="Mail" autoComplete="off" required />
								<p className="text-xs leading-5 text-fg-muted">Use a short name that is easy to recognize in browser tabs and workspace navigation.</p>
							</div>

							<div className="space-y-3">
								<div>
									<Label>Workspace icon</Label>
									<p className="mt-1 text-xs leading-5 text-fg-muted">Used as the app identity mark and browser icon.</p>
								</div>
								<Input ref={inputRef} type="file" accept={BRANDING_ICON_ACCEPT} className="sr-only" aria-label="Choose workspace icon" onChange={(event) => pickIcon(event.target.files?.[0] ?? null)} />
								<button
									type="button"
									onClick={() => inputRef.current?.click()}
									onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
									onDragLeave={() => setDragging(false)}
									onDrop={handleDrop}
									className={"flex w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-5 text-center transition-colors sm:flex-row sm:text-left " + (dragging ? "border-focus bg-accent-tint" : "border-line-strong bg-surface-subtle hover:border-focus hover:bg-surface-muted")}
								>
									<span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
										<img src={iconUrl} alt="Workspace icon preview" className="h-full w-full object-contain" />
									</span>
									<span className="min-w-0">
										<span className="flex items-center justify-center gap-2 text-sm font-semibold text-fg sm:justify-start"><ImagePlus className="h-4 w-4 text-accent" />Choose an image or drop it here</span>
										<span className="mt-1 block text-xs leading-5 text-fg-muted">PNG, JPEG, WebP, or GIF · maximum 2 MB</span>
										<span className="mt-2 block text-xs font-medium text-accent-strong">{icon ? icon.name : "Select a replacement icon"}</span>
									</span>
								</button>
								{icon && <Button type="button" variant="outline" size="sm" onClick={() => { setIcon(null); releasePreview(); if (inputRef.current) inputRef.current.value = ""; setStatusMessage("Selected replacement removed from this draft.", "info"); }}>Remove selected replacement</Button>}
							</div>

							<div className="rounded-xl border border-line bg-surface-subtle px-4 py-3">
								<div className="flex items-start gap-3">
									<LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" />
									<p className="text-xs leading-5 text-fg-muted">Only the primary administrator can save branding. Uploaded icons are limited to 2 MB and supported image formats.</p>
								</div>
							</div>

							{status && <p role="status" aria-live="polite" className={"rounded-xl border px-4 py-3 text-sm " + (statusKind === "success" ? "border-success-line bg-success-tint text-success" : statusKind === "error" ? "border-line bg-warning-tint text-warning" : "border-line bg-surface-subtle text-fg-secondary")}>{status}</p>}

							<div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
								<Button type="submit" disabled={saving || !normalizedName || !hasChanges}>{saving ? "Saving identity…" : "Save branding"}</Button>
								<Button type="button" variant="outline" onClick={resetDraft} disabled={saving || !hasChanges}>Discard draft</Button>
							</div>
						</form>
					</CardContent>
				</Card>

				<div className="min-w-0 space-y-4">
					<Card className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
						<CardHeader className="border-b border-line px-5 py-5 sm:px-6">
							<CardTitle>Live preview</CardTitle>
							<CardDescription>This preview updates as you edit. It does not publish until you save.</CardDescription>
						</CardHeader>
						<CardContent className="space-y-5 p-5 sm:p-6">
							<div className="overflow-hidden rounded-xl border border-line bg-canvas">
								<div className="flex items-center gap-2 border-b border-line bg-surface-muted px-3 py-2">
									<span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-md bg-surface"><img src={iconUrl} alt="" className="h-full w-full object-contain" /></span>
									<span className="min-w-0 flex-1 truncate text-xs font-medium text-fg">{normalizedName || branding.appName}</span>
									<span className="text-[10px] text-fg-muted">Workspace</span>
								</div>
								<div className="flex items-center gap-3 bg-surface px-4 py-5">
									<img src={iconUrl} alt="" className="h-11 w-11 rounded-xl border border-line bg-surface-subtle object-contain p-1" />
									<div className="min-w-0"><p className="truncate text-base font-semibold text-fg">{normalizedName || branding.appName}</p><p className="text-xs text-fg-muted">By Shah Dhairya</p></div>
								</div>
								<div className="border-t border-line bg-surface-subtle px-4 py-3">
									<div className="flex items-center gap-2 text-xs text-fg-secondary"><span className="h-2 w-2 rounded-full bg-success-tint" />Inbox <span className="ml-auto text-fg-muted">Preview</span></div>
								</div>
							</div>
							<div className="grid grid-cols-2 gap-3">
								<div className="rounded-xl border border-line bg-surface-subtle p-4">
									<p className="text-[11px] font-medium uppercase tracking-wide text-fg-muted">App icon</p>
									<div className="mt-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface p-1"><img src={iconUrl} alt="" className="h-full w-full object-contain" /></div>
								</div>
								<div className="rounded-xl border border-line bg-surface-subtle p-4">
									<p className="text-[11px] font-medium uppercase tracking-wide text-fg-muted">Browser label</p>
									<p className="mt-3 line-clamp-2 break-words text-sm font-semibold text-fg">{normalizedName || branding.appName}</p>
									<p className="mt-1 text-xs text-fg-muted">Workspace</p>
								</div>
							</div>
							<div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
								<div className="flex items-center gap-2 text-xs text-fg-muted"><CheckCircle2 className="h-4 w-4 text-success" />{hasChanges ? "Previewing unsaved changes" : "Showing saved branding"}</div>
								<Button type="button" size="sm" variant="outline" onClick={() => void copyIconUrl()}>Copy saved icon URL<ArrowRight className="h-4 w-4" /></Button>
							</div>
						</CardContent>
					</Card>
					<div className="rounded-2xl border border-line bg-surface-subtle p-5">
						<h2 className="text-sm font-semibold text-fg">Branding scope</h2>
						<p className="mt-2 text-sm leading-6 text-fg-secondary">This panel updates the application name and icon. Email content, mailbox addresses, custom domain settings, and the workspace color system remain unchanged.</p>
						<Link href="/licenses" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent-strong hover:underline">View edition and licensing<ArrowRight className="h-4 w-4" /></Link>
					</div>
				</div>
			</div>
		</div>
	);
}
