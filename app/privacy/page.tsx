export default function Privacy() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl bg-white px-6 py-12 text-slate-900">
      <h1 className="mb-8 text-3xl font-bold">Privacy Policy</h1>

      <p className="mb-6 leading-7">Aqua convert is run by Thapelo Skhosana.</p>

      <section className="mb-6">
        <h2 className="mb-2 text-xl font-semibold">What we collect</h2>
        <p className="leading-7">
          [e.g. your name, email and profile picture from Facebook Login]
        </p>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 text-xl font-semibold">Why we collect it</h2>
        <p className="leading-7">
          [e.g. to create your account and sign you in]
        </p>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 text-xl font-semibold">Sharing and storage</h2>
        <p className="leading-7">
          We do not sell your data. We use Mongodb and vercel to run the app. We
          keep data for 6 months.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">
          Your rights and data deletion
        </h2>
        <p className="leading-7">
          Under POPIA you can ask to see, correct or delete your data. Email{" "}
          <a
            className="text-blue-700 underline"
            href="mailto:pmanskhosana@gmail.com"
          >
            pmanskhosana@gmail.com
          </a>
          . You may also complain to the Information Regulator.
        </p>
      </section>
    </main>
  );
}