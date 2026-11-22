import { MessageSquareQuote, Compass, Lightbulb, Target, CheckCircle } from 'lucide-react';
import Card from '../common/Card';
import './LearningOverview.css';

export default function LearningOverview({ profile }) {
  if (!profile) return null;

  return (
    <section className="learning-overview" id="overview">
      <div className="learning-overview__grid">
        {/* In Plain English Card */}
        <Card hoverable={false} className="learning-overview__card learning-overview__card--plain">
          <div className="learning-overview__card-head">
            <div className="learning-overview__icon-box learning-overview__icon-box--emerald">
              <MessageSquareQuote size={20} />
            </div>
            <div>
              <span className="learning-overview__kicker">Intuition</span>
              <h2 className="learning-overview__title">In Plain English</h2>
            </div>
          </div>
          <p className="learning-overview__text">
            {profile.beginnerExplanation || profile.definition}
          </p>
        </Card>

        {/* Why Should You Learn This Card */}
        <Card hoverable={false} className="learning-overview__card learning-overview__card--why">
          <div className="learning-overview__card-head">
            <div className="learning-overview__icon-box learning-overview__icon-box--amber">
              <Compass size={20} />
            </div>
            <div>
              <span className="learning-overview__kicker">Practical Relevance</span>
              <h2 className="learning-overview__title">Why Should You Learn This?</h2>
            </div>
          </div>
          <p className="learning-overview__text">
            {profile.whyLearnThis}
          </p>
        </Card>

        {/* Real-World Example Card */}
        <Card hoverable={false} className="learning-overview__card learning-overview__card--example">
          <div className="learning-overview__card-head">
            <div className="learning-overview__icon-box learning-overview__icon-box--sky">
              <Lightbulb size={20} />
            </div>
            <div>
              <span className="learning-overview__kicker">Concrete Case</span>
              <h2 className="learning-overview__title">Real-World Example</h2>
            </div>
          </div>
          <p className="learning-overview__text">
            {profile.example}
          </p>
        </Card>

        {/* Learning Outcomes Card */}
        <Card hoverable={false} className="learning-overview__card learning-overview__card--outcomes">
          <div className="learning-overview__card-head">
            <div className="learning-overview__icon-box learning-overview__icon-box--emerald">
              <Target size={20} />
            </div>
            <div>
              <span className="learning-overview__kicker">Competencies</span>
              <h2 className="learning-overview__title">Learning Outcomes</h2>
            </div>
          </div>
          <ul className="learning-overview__outcomes-list">
            {(profile.learningOutcomes || []).map((outcome, idx) => (
              <li key={idx} className="learning-overview__outcome-item">
                <CheckCircle size={15} className="learning-overview__outcome-icon" />
                <span>{outcome}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
