import { Database, Calculator, FlaskConical, Target } from 'lucide-react';
import DomainLanding from '../components/domain/DomainLanding';

export default function DataSciencePage() {
  return (
    <DomainLanding
      domainId="data-science"
      domainTitle="Data Science"
      domainDescription="Master the end-to-end science of data: exploratory data analysis, descriptive and inferential statistics, probability distributions, matrix transformations, and feature engineering to turn raw numbers into empirical insight."
      accentColor="var(--ds-accent, #10B981)"
      glowColor="var(--ds-glow, rgba(16, 185, 129, 0.12))"
      icon={Database}
      toolLinks={[
        { label: 'Statistics & Probability Lab', path: '/mathematics?topic=statistics', icon: Calculator },
        { label: 'PCA Projection Lab', path: '/laboratory?lab=pca', icon: FlaskConical },
        { label: 'Data Cleaning Mission', path: '/missions', icon: Target },
      ]}
    />
  );
}
