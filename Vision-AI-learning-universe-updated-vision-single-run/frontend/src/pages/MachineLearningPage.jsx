import { Brain, FlaskConical, Hammer, HelpCircle, Trophy } from 'lucide-react';
import DomainLanding from '../components/domain/DomainLanding';

export default function MachineLearningPage() {
  return (
    <DomainLanding
      domainId="machine-learning"
      domainTitle="Machine Learning"
      domainDescription="Understand how algorithms learn representations from data. Dissect supervised regression and classification, unsupervised clustering, loss minimization, and generalization theory through live interactive models."
      accentColor="var(--ml-accent, #38BDF8)"
      glowColor="var(--ml-glow, rgba(56, 189, 248, 0.12))"
      icon={Brain}
      toolLinks={[
        { label: 'AI Laboratory', path: '/laboratory', icon: FlaskConical },
        { label: 'Break-It Lab', path: '/break-it', icon: Hammer },
        { label: 'What-If Studio', path: '/what-if', icon: HelpCircle },
        { label: 'ML Challenges', path: '/challenges', icon: Trophy },
      ]}
    />
  );
}
