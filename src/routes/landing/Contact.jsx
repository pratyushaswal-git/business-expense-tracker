import ContactForm from '../../landing/ContactForm.jsx';

export default function Contact() {
  return (
    <section className="ldemo" id="contact">
      <div className="ldemo-inner">
        <span className="lfeat-eyebrow">Contact</span>
        <h1 className="ldemo-title">Get in touch</h1>
        <p className="ldemo-blurb">
          Want a walkthrough of the app, or to talk about a custom build? Fill out the form
          below — it lands in my inbox with an <code>[Expense Manager]</code> subject line. I&rsquo;ll
          usually reply within a business day or two.
        </p>
      </div>

      <ContactForm
        id="contact-form"
        title="Tell me what you need"
        blurb="The more context you give, the more useful my first reply will be."
      />
    </section>
  );
}
