import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | Aqua Convert",
  description: "The terms for using Aqua Convert.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white font-sans leading-7 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
      <header className="bg-cyan-900 text-white">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <p className="font-semibold text-cyan-200">Aqua Convert</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">Terms of Service</h1>
          <p className="mt-3 text-cyan-100">Last updated: 26 December 2026</p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10 space-y-8
        [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-cyan-900 dark:[&_h2]:text-cyan-300
        [&_ul]:list-disc [&_ul]:pl-6 [&_a]:underline">

        <section>
          <h2>1. Acceptance of these terms</h2>
          <p>Aqua Convert (“we”, “us”) provides tools to convert video files and to merge and compress PDF files. By using the service, you agree to these terms. If you do not agree, please do not use it.</p>
        </section>

        <section>
          <h2>2. Eligibility and accounts</h2>
          <p>You must be at least 18, or have permission from a parent or guardian. If you sign in with an account, including Google sign-in, you are responsible for keeping it secure and for activity under it.</p>
        </section>

        <section>
          <h2>3. Your files</h2>
          <p>You keep all rights to the files you use with Aqua Convert. You give us permission to process them only as needed to provide the service. You confirm that you have the right to use and process every file you submit.</p>
          <p className="mt-3">Keep your own copy of your original files. Aqua Convert is not a storage or backup service.</p>
        </section>

        <section>
          <h2>4. Acceptable use</h2>
          <p>You may not use Aqua Convert to:</p>
          <ul>
            <li>process illegal content or content that infringes someone else’s rights;</li>
            <li>upload malware or harmful code;</li>
            <li>remove copy protection from files you are not authorised to unlock;</li>
            <li>overload, disrupt, reverse engineer or gain unauthorised access to the service;</li>
            <li>use bots or automated tools without our written permission.</li>
          </ul>
        </section>

        <section>
          <h2>5. Output quality</h2>
          <p>Converting and compressing can reduce quality or change formatting, metadata, links or signatures. Check the output before relying on it or deleting anything.</p>
        </section>

        <section>
          <h2>6. Privacy</h2>
          <p>Our <Link href="/privacy">Privacy Policy</Link> explains how we handle personal information and files.</p>
        </section>

        <section>
          <h2>7. Our intellectual property</h2>
          <p>The Aqua Convert name, software and design belong to us or our licensors. These terms do not transfer any of those rights to you.</p>
        </section>

        <section>
          <h2>8. Suspension and termination</h2>
          <p>We may limit or end your access if you break these terms or put the service or others at risk. You may stop using the service at any time.</p>
        </section>

        <section>
          <h2>9. Disclaimer and liability</h2>
          <p>The service is provided “as is” and “as available”. We do not promise that it will be uninterrupted or error-free. To the extent the law allows, we are not liable for indirect or consequential loss, including lost data or profits. Nothing in these terms limits rights you have under consumer protection law, including the Consumer Protection Act 68 of 2008.</p>
        </section>

        <section>
          <h2>10. Changes to these terms</h2>
          <p>We may update these terms. We will post the new version here and change the date above. Continued use after an update means you accept it.</p>
        </section>

        <section>
          <h2>11. Governing law</h2>
          <p>These terms are governed by the laws of the Republic of South Africa.</p>
        </section>

        <section>
          <h2>12. Contact us</h2>
          <p>Questions about these terms: <a href="mailto:support@yourdomain.com">pmanskhosana@gmail.com</a></p>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-sm">© 2026 Aqua Convert</footer>
    </div>
  );
}
