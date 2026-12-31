import Link from "next/link";
import { CheckCircle2, Users, Palette, Mail, KeyRound, ArrowRight, FileText } from "@/components/icons";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/design-system";
import { MailWordmark } from "@/components/mail-wordmark";
import { LicenseActivation } from "./license-activation";
import { getSelfHostedEntitlements } from "@/lib/licenses/local-edition";

export default function LicensesPage() {
  const features = getSelfHostedEntitlements();
  const items = [
    { icon: Users, title: "Unlimited accounts", description: "No local application seat cap. Administrators manage account creation.", enabled: features.canManageAccounts && features.accountSeatLimit === null, href: "/accounts", action: "Manage accounts" },
    { icon: Mail, title: "Shared mailboxes", description: "Assign mailbox access to authorized teammates.", enabled: features.canShareMailboxes },
    { icon: Palette, title: "Custom branding", description: "Personalize the workspace name and app icon.", enabled: features.canCustomizeBranding, href: "/branding", action: "Open brand studio" },
    { icon: Mail, title: "Email forwarding", description: "Configure forwarding for supported accounts.", enabled: features.canForwardEmail },
  ];

  return (
    <div data-admin-workspace="licenses" className="min-w-0 space-y-6 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-5 rounded-3xl border border-line bg-linear-to-br from-accent-tint via-surface to-surface px-5 py-6 sm:px-8 sm:py-8">
        <div className="min-w-0 flex-1">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-accent-strong"><KeyRound className="h-4 w-4" aria-hidden="true" />Edition &amp; entitlements</p>
          <h1 className="text-3xl font-semibold tracking-tight text-fg md:text-4xl">License / Upgrade</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-fg-muted">Understand what this installation includes, manage optional upstream license validation, and review the terms that apply to your deployment.</p>
        </div>
        <Badge className="border border-success-line bg-success-tint text-success"><CheckCircle2 className="h-4 w-4" />Independent local edition</Badge>
      </header>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
        <Card className="relative isolate overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
          <div aria-hidden="true" className="pointer-events-none absolute -end-24 -top-24 -z-10 h-72 w-72 rounded-full border border-line-strong bg-accent-tint opacity-50" />
          <CardHeader className="px-5 pb-0 pt-5 sm:px-6 sm:pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3"><MailWordmark /><Badge className="border border-success-line bg-success-tint text-success"><CheckCircle2 className="h-4 w-4" />Active locally</Badge></div>
          </CardHeader>
          <CardContent className="px-5 pb-5 pt-6 sm:px-6 sm:pb-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent-strong">Current installation</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-fg sm:text-3xl">Self-Hosted Edition</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-fg-secondary">The included local capabilities do not require an activation key. This independent edition is separate from an official Mailflare Pro or Team license.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-surface-subtle p-4"><p className="text-xs text-fg-muted">Account seats</p><p className="mt-2 text-xl font-semibold text-fg">{features.accountSeatLimit === null ? "Unlimited" : features.accountSeatLimit}</p><p className="mt-1 text-xs text-fg-muted">Local application policy</p></div>
              <div className="rounded-xl border border-line bg-surface-subtle p-4"><p className="text-xs text-fg-muted">Activation key</p><p className="mt-2 text-xl font-semibold text-fg">Not required</p><p className="mt-1 text-xs text-fg-muted">For included features</p></div>
              <div className="rounded-xl border border-line bg-surface-subtle p-4"><p className="text-xs text-fg-muted">Edition type</p><p className="mt-2 text-xl font-semibold text-fg">Self-hosted</p><p className="mt-1 text-xs text-fg-muted">Independent AGPL fork</p></div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-line bg-surface shadow-sm">
          <CardHeader className="px-5 pb-2 pt-5 sm:px-6 sm:pt-6"><CardTitle className="text-base">Deployment checklist</CardTitle></CardHeader>
          <CardContent className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
            <div className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" /><div><p className="text-sm font-semibold text-fg">Local features enabled</p><p className="mt-1 text-xs leading-5 text-fg-muted">Included capabilities are available subject to permissions and infrastructure.</p></div></div>
            <div className="flex items-start gap-3"><KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-accent" /><div><p className="text-sm font-semibold text-fg">Upstream key is optional</p><p className="mt-1 text-xs leading-5 text-fg-muted">Only use the separate activation panel for a license you have purchased.</p></div></div>
            <div className="flex items-start gap-3"><FileText className="mt-0.5 h-5 w-5 shrink-0 text-fg-muted" /><div><p className="text-sm font-semibold text-fg">Review legal terms</p><p className="mt-1 text-xs leading-5 text-fg-muted">Hosting, provider quotas, storage, and maintenance remain separate.</p></div></div>
            <Button asChild variant="outline" className="w-full"><Link href="/legal#license">Review license information<ArrowRight className="h-4 w-4" /></Link></Button>
          </CardContent>
        </Card>
      </section>

      <nav aria-label="License page sections" className="flex flex-wrap gap-2">
        <Button variant="outline" asChild size="sm"><Link href="#capabilities">Included capabilities</Link></Button>
        <Button variant="outline" asChild size="sm"><Link href="#upstream-license">Upstream license</Link></Button>
        <Button variant="outline" asChild size="sm"><Link href="/legal#license">Legal information</Link></Button>
      </nav>

      <section id="capabilities" aria-label="Included capabilities" className="scroll-mt-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-xl font-semibold tracking-tight text-fg">Included capabilities</h2><p className="mt-1 text-sm leading-6 text-fg-muted">Current local feature policy for this installation.</p></div>
          <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-fg-muted">4 capability areas</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map(({ icon: Icon, title, description, enabled, href, action }) => (
            <Card key={title} className="rounded-2xl border border-line bg-surface shadow-sm transition-colors hover:border-line-strong">
              <CardContent className="space-y-4 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-accent-tint text-accent"><Icon className="h-5 w-5" /></span>
                  <span className={enabled ? "inline-flex items-center gap-1.5 rounded-full border border-success-line bg-success-tint px-2.5 py-1 text-xs font-semibold text-success" : "inline-flex items-center rounded-full border border-line bg-surface-subtle px-2.5 py-1 text-xs font-medium text-fg-muted"}>{enabled && <CheckCircle2 className="h-3.5 w-3.5" />}{enabled ? "Included" : "Unavailable"}</span>
                </div>
                <div><h3 className="font-semibold text-fg">{title}</h3><p className="mt-1.5 text-sm leading-6 text-fg-secondary">{description}</p></div>
                {href && action && <Button size="sm" variant="outline" asChild><Link href={href}>{action}<ArrowRight className="h-4 w-4" /></Link></Button>}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="upstream-license" className="scroll-mt-6 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line bg-surface-subtle px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-accent"><KeyRound className="h-5 w-5" /></span>
            <div><h2 className="font-semibold text-fg">Official upstream license</h2><p className="mt-1 text-sm leading-5 text-fg-muted">Optional key management, kept separate from local edition access.</p></div>
          </div>
          <Badge className="border border-line bg-surface text-fg-secondary">Optional</Badge>
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          <p className="max-w-3xl text-sm leading-6 text-fg-secondary">The local edition works without upstream activation. The panel below communicates with the original license validation service for a genuinely purchased upstream Pro or Team key; it does not create, simulate, or grant a commercial license.</p>
          <details className="group rounded-xl border border-line bg-surface-subtle">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 text-sm font-semibold text-fg focus-visible:outline-2 focus-visible:outline-focus">
              <span className="flex items-center gap-2"><KeyRound className="h-4 w-4 text-accent" />Open license activation and validation</span>
              <span className="text-xs font-medium text-accent-strong group-open:hidden">Show panel</span>
              <span className="hidden text-xs font-medium text-accent-strong group-open:inline">Hide panel</span>
            </summary>
            <div className="border-t border-line p-4 sm:p-5"><LicenseActivation /></div>
          </details>
        </div>
      </section>

      <Card className="rounded-2xl border border-line bg-surface-subtle shadow-none">
        <CardHeader className="px-5 pb-2 pt-5 sm:px-6"><CardTitle className="flex items-center gap-2 text-base"><FileText className="h-5 w-5 text-accent" />License and infrastructure notes</CardTitle></CardHeader>
        <CardContent className="space-y-3 px-5 pb-5 text-sm leading-6 text-fg-secondary sm:px-6">
          <p>This installation remains subject to its AGPL license. Hosting, email provider charges, storage, external services, and maintenance are separate operational responsibilities.</p>
          <p>Local capabilities do not override administrator controls, mailbox grants, account permissions, or infrastructure limits.</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="outline" size="sm" asChild><Link href="/legal#license">Read legal information<ArrowRight className="h-4 w-4" /></Link></Button>
            <Button variant="outline" size="sm" asChild><Link href="/branding">Manage branding<ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
