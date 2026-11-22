import { Zap, Eye, Dna, Bug, Compass } from 'lucide-react';
import DomainLanding from '../components/domain/DomainLanding';

export default function DeepLearningPage() {
  return (
    <DomainLanding
      domainId="deep-learning"
      domainTitle="Deep Learning"
      domainDescription="Explore deep neural architectures and representation learning. Dissect forward signal propagation, non-linear activations, 6-stage backpropagation, convolution, attention mechanisms, and modern transformers."
      accentColor="var(--dl-accent, #F59E0B)"
      glowColor="var(--dl-glow, rgba(245, 158, 11, 0.12))"
      icon={Zap}
      toolLinks={[
        { label: 'Inside the Model', path: '/inside-model', icon: Eye },
        { label: 'Algorithm Evolution', path: '/evolution', icon: Dna },
        { label: 'Debugging Simulator', path: '/debugging', icon: Bug },
        { label: 'Library Graph', path: '/library-graph', icon: Compass },
      ]}
    />
  );
}
