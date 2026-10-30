import type { Metadata } from "next";
import Link from "next/link";
import LandingNav from "@/components/LandingNav";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service and Privacy Policy",
  description: `How ${SITE_NAME} collects, stores and protects your data, and the terms for using the platform.`,
  alternates: { canonical: "/terms" },
};

const LAST_UPDATED = "8 October 2026"; // keep in step with TERMS_VERSION in backend/app/models/user.py
const CONTACT_EMAIL = "support@nyumbanihomes.co.ke";

const SECTIONS = [
  { id: "terms", label: "Terms of Service" },
  { id: "privacy", label: "Privacy Policy" },
  { id: "security", label: "How we secure your data" },
  { id: "rights", label: "Your rights" },
  { id: "contact", label: "Contact us" },
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">{title}</h2>
      <div className="space-y-4 text-gray-600 leading-relaxed">{children}</div>
    </section>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="font-semibold text-gray-900 pt-2">{children}</h3>;
}

function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc pl-5 space-y-1.5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <LandingNav />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Terms of Service and Privacy Policy</h1>
        <p className="text-sm text-gray-500 mt-3">Last updated {LAST_UPDATED}</p>

        <p className="text-gray-600 mt-6 leading-relaxed">
          {SITE_NAME} is an online platform that helps landlords and property managers in Kenya manage properties,
          tenants, invoices, payments and reports. By creating an account you agree to these terms and to how we handle
          data as described below. Please read them carefully.
        </p>

        <nav className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-5">
          <p className="text-sm font-semibold text-gray-900 mb-2">On this page</p>
          <ol className="list-decimal pl-5 space-y-1 text-sm">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-blue-600 hover:underline">{s.label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-14">
          <Section id="terms" title="1. Terms of Service">
            <H3>Your account</H3>
            <List items={[
              "You must give accurate information when you sign up and keep your login details private.",
              "You are responsible for everything done under your account, including by team members you invite.",
              "You must be at least 18 years old and able to enter into a binding agreement.",
            ]} />

            <H3>Your data and your tenants&apos; data</H3>
            <p>
              Everything you enter, including properties, tenants, leases, invoices, payments, readings and documents,
              remains yours. You confirm that you have the right to record your tenants&apos; personal information and
              that you will use it only for managing your tenancies, in line with the Kenya Data Protection Act, 2019.
              For tenant data, you are the data controller and {SITE_NAME} processes it on your behalf.
            </p>

            <H3>Acceptable use</H3>
            <List items={[
              "Do not use the platform for anything illegal, fraudulent or harmful.",
              "Do not try to access other customers' data, break our security, or overload the service.",
              "Do not send tenants messages through the platform that are abusive or unrelated to their tenancy.",
            ]} />

            <H3>Pricing</H3>
            <p>
              {SITE_NAME} is currently free to use during our early-access period. Before we start charging for any
              plan, we will tell you by email and give you time to decide. You will never be charged without agreeing
              to it first.
            </p>

            <H3>Availability and liability</H3>
            <p>
              We work hard to keep the service available and accurate, but we provide it &quot;as is&quot;. You are
              responsible for checking invoices, balances and reports before relying on them. To the extent the law
              allows, {SITE_NAME} is not liable for indirect losses such as lost rent or lost profits arising from use
              of the service.
            </p>

            <H3>Ending your account</H3>
            <p>
              You can stop using the service at any time. We may suspend accounts that break these terms. We may update
              these terms; if a change is significant we will notify you, and continuing to use the service means you
              accept the updated terms.
            </p>
          </Section>

          <Section id="privacy" title="2. Privacy Policy">
            <H3>What we collect</H3>
            <List items={[
              <><strong>Your account:</strong> name, email address, phone number (if you add one), password (stored only as a secure hash), and your Google account ID if you sign in with Google.</>,
              <><strong>Your organisation:</strong> name, address, phone, email and tax settings.</>,
              <><strong>Records you enter:</strong> properties, units, tenants (name, phone, email, ID number, profession), leases, invoices, payments, water and electricity readings, expenses and uploaded lease documents.</>,
              <><strong>Support and activity:</strong> support tickets you send us, and a log of important account actions (such as payments recorded) to help with support and security.</>,
            ]} />

            <H3>How we use it</H3>
            <List items={[
              "To run the platform: storing your records, generating invoices, statements and reports.",
              "To keep your account secure: sending login verification codes and detecting misuse.",
              "To send invoices and notices to your tenants by email, SMS or WhatsApp when you choose to.",
              "To respond to your support requests and tell you about important changes to the service.",
            ]} />
            <p>We do not sell your data or your tenants&apos; data, and we do not use it for advertising.</p>

            <H3>Who we share it with</H3>
            <p>We share data only with the services needed to run the platform:</p>
            <List items={[
              <><strong>Our hosting provider</strong>, whose servers are located outside Kenya. Data is transferred there over encrypted connections and protected as described below.</>,
              <><strong>Google</strong>, if you choose to sign in with Google.</>,
              <><strong>Email delivery</strong>, to send login codes and invoices.</>,
              <><strong>Africa&apos;s Talking and Twilio</strong>, to deliver SMS and WhatsApp messages you send to tenants.</>,
              <><strong>Safaricom M-Pesa</strong>, if paid plans are introduced and you pay through M-Pesa.</>,
            ]} />
            <p>We may also disclose data where Kenyan law requires it.</p>

            <H3>Cookies</H3>
            <p>
              We use one essential cookie to keep you logged in. It cannot be read by scripts on the page and expires
              when your session ends. We also store a few preferences in your browser. We do not use advertising or
              tracking cookies.
            </p>

            <H3>How long we keep it</H3>
            <p>
              We keep your data while your account is active. When you delete your account, or ask us to, we delete your
              personal data, except where we must keep certain records for legal or accounting reasons.
            </p>
          </Section>

          <Section id="security" title="3. How we secure your data">
            <List items={[
              "All traffic between your browser and our servers is encrypted with HTTPS.",
              "Passwords are stored using bcrypt hashing. We never store or see your actual password.",
              "Every login is confirmed with a one-time code sent to your email, and you can add an authenticator app for two-factor authentication.",
              "Your login session is held in a secure, HttpOnly cookie that expires automatically after a period of inactivity.",
              "Each organisation's data is kept separate. Every request is checked so that users can only see and change their own organisation's records.",
              "Login and verification attempts are rate-limited to slow down password-guessing attacks.",
            ]} />
            <p>
              No system is completely secure. If we become aware of a breach affecting your personal data, we will notify
              you and the Office of the Data Protection Commissioner as required by law.
            </p>
          </Section>

          <Section id="rights" title="4. Your rights">
            <p>Under the Kenya Data Protection Act, 2019, you have the right to:</p>
            <List items={[
              "be told how your personal data is used (this policy);",
              "access the personal data we hold about you;",
              "correct data that is wrong or incomplete;",
              "ask us to delete your data;",
              "object to certain uses of your data.",
            ]} />
            <p>
              You can update most of your details in Settings, or email us to make a request. Tenants whose data is held by
              a landlord on {SITE_NAME} should first contact that landlord. If you are unhappy with how we handle your data,
              you may complain to the Office of the Data Protection Commissioner (ODPC).
            </p>
          </Section>

          <Section id="contact" title="5. Contact us">
            <p>
              For questions about these terms, privacy requests or security concerns, email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-blue-600 font-medium hover:underline">{CONTACT_EMAIL}</a>.
            </p>
          </Section>
        </div>

        <div className="mt-14 border-t border-gray-100 pt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-sm">
          <Link href="/" className="text-blue-600 hover:underline">← Back to home</Link>
          <Link href="/signup" className="text-center bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-5 py-2.5">
            Create an account
          </Link>
        </div>
      </main>
    </div>
  );
}
