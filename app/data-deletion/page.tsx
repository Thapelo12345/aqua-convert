import type { Metadata } from "next";

const APP_NAME = "Aqua convert";
const BUSINESS_NAME = "Thapelo Skhosana";

export const metadata: Metadata = {
  title: `Delete your account and data | ${APP_NAME}`,
  description: `How to delete your ${APP_NAME} account and user details.`,
};

const steps = [
  <>Log in to your {APP_NAME} account.</>,
  <>Click <strong>Logout</strong>. A dropdown menu appears.</>,
  <>In that menu, click <strong>Delete account</strong>.</>,
];

export default function DataDeletionPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <div className="mx-auto max-w-xl leading-relaxed">
        <h1 className="mb-4 text-3xl font-bold">Delete your account and data</h1>
        <p>You can delete your {APP_NAME} account and user details yourself, from inside your account.</p>

        <h2 className="mb-2 mt-8 text-xl font-semibold">How to delete your account</h2>
        <ol className="list-decimal pl-6 marker:font-bold marker:text-red-700 dark:marker:text-red-400">
          {steps.map((step, i) => (
            <li key={i} className="border-b border-slate-200 py-3 dark:border-slate-700">
              {step}
            </li>
          ))}
        </ol>

        <h2 className="mb-2 mt-8 text-xl font-semibold">What happens next</h2>
        <p>Your user details are deleted. You will not be able to recover your account afterwards.</p>

        <footer className="mt-10 text-sm text-slate-500 dark:text-slate-400">© {BUSINESS_NAME}</footer>
      </div>
    </main>
  );
}
