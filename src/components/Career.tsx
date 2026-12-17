import { site } from "../data/site";
import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          {site.experience.map((item) => (
            <div
              className="career-info-box"
              key={`${item.company}-${item.role}-${item.period}`}
            >
              <div className="career-info-in">
                <div className="career-role">
                  <h4 aria-level={3}>{item.role}</h4>
                  <h5 aria-level={4}>{item.company}</h5>
                </div>
                <h3 aria-level={3}>{item.period}</h3>
              </div>
              <p>{item.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Career;
