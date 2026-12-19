import { site } from "../data/site";
import "./styles/FAQ.css";

/** Visible FAQ. The same list is emitted as FAQPage JSON-LD by plugins/seo.ts. */
const FAQ = () => {
  if (site.faq.length === 0) return null;
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">
        Good <span>Questions</span>
      </h2>
      <p className="faq-sub">
        Quick answers about working with {site.brand}, video editor in{" "}
        {site.location.city}, {site.location.country}.
      </p>
      <div className="faq-list">
        {site.faq.map((item) => (
          <details className="faq-item" key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
};

export default FAQ;
