import { site } from "../data/site";
import "./styles/About.css";

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        {site.profile.src && (
          <img
            className="about-photo"
            src={site.profile.src}
            alt={site.profile.alt}
            width={120}
            height={120}
            loading="lazy"
            decoding="async"
          />
        )}
        <h3 className="title">About Me</h3>
        <p className="para" role="group">{site.about}</p>
      </div>
    </div>
  );
};

export default About;
