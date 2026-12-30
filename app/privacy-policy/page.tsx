import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Football Pulse",
  description: "Our privacy policy outlines how Football Pulse handles information, cookies, analytics, and third-party advertising services.",
  alternates: { canonical: "https://www.footballpulse.online/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto flex flex-col gap-10">

        <div className="flex flex-col gap-4">
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-4">Privacy Policy</h1>
        </div>

        <div className="prose prose-invert max-w-none flex flex-col gap-8 text-foreground/80 leading-relaxed prose-a:no-underline prose-a:decoration-transparent">
          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-foreground uppercase tracking-wide">1. Introduction</h2>
            <p>
              Welcome to Football Pulse (https://www.footballpulse.online). We respect your privacy and want to be transparent
              about the limited information collected when you browse our website, subscribe to our newsletter, or contact us.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-foreground uppercase tracking-wide">2. Information We Collect</h2>
            <p>
              Football Pulse does not require user registration or accounts, and we do not collect telephone numbers or login credentials.
              Information is only handled in the following ways:
            </p>
            <ul className="list-disc pl-6 flex flex-col gap-2">
              <li>
                <strong>Newsletter Email Address:</strong> If you voluntarily submit your email address through our newsletter signup form,
                it is stored in our database solely to manage newsletter subscriptions.
              </li>
              <li>
                <strong>Direct Email Inquiries:</strong> If you contact us by email, we receive your email address and the contents of your message
                in order to respond.
              </li>
              <li>
                <strong>Browser Preferences:</strong> We store your light/dark theme selection locally in your browser using{" "}
                <code>localStorage</code>.
              </li>
              <li>
                <strong>Usage &amp; Technical Information:</strong> Our hosting infrastructure and third-party analytics/advertising providers
                may automatically process standard technical data such as IP address, browser type, device information, referring URLs, and pages visited.
              </li>
            </ul>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-foreground uppercase tracking-wide">3. Analytics, Cookies &amp; Third-Party Advertising</h2>
            <p>
              Football Pulse uses third-party analytics and advertising services that may set or read cookies, web beacons, or similar
              browser technologies when you visit the site:
            </p>
            <ul className="list-disc pl-6 flex flex-col gap-2">
              <li>
                <strong>Google Analytics:</strong> We use Google Analytics to understand overall site traffic and page performance.
                Google Analytics processes usage data in accordance with Google&apos;s privacy policies.
              </li>
              <li>
                <strong>Google AdSense:</strong> We use Google AdSense to display advertisements. Third-party vendors, including Google,
                use cookies to serve ads based on your prior visits to this website or other websites. You can manage ad personalization
                preferences in Google&apos;s Ads Settings.
              </li>
              <li>
                <strong>Additional Ad Networks:</strong> We also integrate third-party advertising scripts (including ProfitableRateCPM and
                native banner ad scripts) that may collect standard technical or interaction data required to deliver advertisements.
              </li>
            </ul>
            <p>
              You can control, block, or delete cookies and site storage at any time through your browser settings.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-foreground uppercase tracking-wide">4. Third-Party Services &amp; Data Storage</h2>
            <p>
              Newsletter subscription emails are stored in our PostgreSQL database (hosted on Neon), and the website is hosted on Vercel.
              These service providers process data only as needed to operate the website and deliver requested content.
            </p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-foreground uppercase tracking-wide">5. Your Choices &amp; Requests</h2>
            <p>
              You may browse Football Pulse without submitting any personal email address, disable cookies in your browser, or contact us
              to request removal of your email address from our newsletter list.
            </p>
          </section>

          <div className="p-8 border border-border bg-card rounded-3xl mt-4">
            <p className="text-sm font-medium">
              If you have any questions about this privacy policy or would like to request removal of your newsletter email, please contact us at{" "}
              <a href="mailto:kaium4619@gmail.com" className="text-primary font-bold hover:underline">
                kaium4619@gmail.com
              </a>
              .
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
