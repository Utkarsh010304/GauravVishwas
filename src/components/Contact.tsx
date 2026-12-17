import { MdArrowOutward, MdCopyright } from "react-icons/md";
import { site } from "../data/site";
import "./styles/Contact.css";

const socialLinks = [
  { label: "YouTube", href: site.social.youtube },
  { label: "Vimeo", href: site.social.vimeo },
  { label: "Instagram", href: site.social.instagram },
  { label: "Behance", href: site.social.behance },
  { label: "LinkedIn", href: site.social.linkedin },
];

const Contact = () => {
  const { email, phone, phoneHref } = site.contact;

  return (
    <div className="contact-section section-container" id="contact">
      <div className="contact-container">
        <h3 aria-level={2}>Contact</h3>
        <div className="contact-flex">
          <div className="contact-box">
            <h4 aria-level={3}>Email</h4>
            <p>
              <a href={`mailto:${email}`} data-cursor="disable">
                {email}
              </a>
            </p>
            {phone && (
              <>
                <h4 aria-level={3}>Phone</h4>
                <p>
                  <a href={phoneHref || `tel:${phone}`} data-cursor="disable">
                    {phone}
                  </a>
                </p>
              </>
            )}
          </div>
          <div className="contact-box">
            <h4 aria-level={3}>Social</h4>
            {socialLinks.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="disable"
                className="contact-social"
              >
                {label} <MdArrowOutward />
              </a>
            ))}
          </div>
          <div className="contact-box">
            <h2>
              Edited &amp; designed <br /> by <span>{site.brand}</span>
            </h2>
            <h5 aria-level={3}>
              <MdCopyright /> {site.year}
            </h5>
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
