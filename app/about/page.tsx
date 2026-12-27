import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About | Aqua Convert",
  description: "Learn about Aqua Convert and the tools it offers.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white font-sans leading-7 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
      <header className="bg-cyan-900 text-white">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <p className="font-semibold text-cyan-200">Aqua Convert</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">About Aqua Convert</h1>
          <p className="mt-3 text-cyan-100">Simple file conversion and PDF tools, in one place.</p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10 space-y-8
        [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-cyan-900 dark:[&_h2]:text-cyan-300
        [&_ul]:list-disc [&_ul]:pl-6 [&_a]:underline">

        <section>
          <h2>What is Aqua Convert?</h2>
          <p>Aqua Convert is a set of easy-to-use tools for everyday file tasks. Whether you need to change a video&rsquo;s format, turn images into a PDF, or tidy up an existing PDF, Aqua Convert handles it quickly and without fuss.</p>
        </section>

        <section>
          <h2>What you can do</h2>
          <ul>
            <li><strong>Convert videos</strong> from one format to another, such as MP4 to 3GP.</li>
            <li><strong>Convert images to PDF</strong> — combine one or more images into a single document.</li>
            <li><strong>Merge PDFs</strong> — join multiple PDF files into one.</li>
            <li><strong>Compress PDFs</strong> — reduce file size while keeping your document usable.</li>
          </ul>
        </section>

        <section>
          <h2>Why Aqua Convert?</h2>
          <p>Most file tools are either bloated with features you never use or hidden behind confusing interfaces. Aqua Convert keeps things focused: pick a tool, upload your file, and get your result. No clutter, no unnecessary steps.</p>
        </section>

        <section>
          <h2>Your files stay yours</h2>
          <p>You keep all rights to the files you use with Aqua Convert. We only process them as needed to provide the service, and we don&rsquo;t act as a storage or backup service. Always keep your own copy of your original files.</p>
          <p className="mt-3">For more detail, see our <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
        </section>

        <section>
          <h2>Get in touch</h2>
          <p>Have a question, a bug report, or a feature suggestion? We&rsquo;d love to hear from you: <a href="mailto:pmanskhosana@gmail.com">pmanskhosana@gmail.com</a></p>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 text-center text-sm">© 2026 Aqua Convert</footer>
    </div>
  );
}