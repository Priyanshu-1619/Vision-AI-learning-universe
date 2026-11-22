import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { LABS, getLabById, getLabsByDomain, LAB_DOMAINS } from './labConfig';
import LabLandingView from './LabLandingView';
import DomainLabLandingView from './DomainLabLandingView';
import CustomizableLabWorkspace from './CustomizableLabWorkspace';
import LabErrorBoundary from './LabErrorBoundary';

// Laboratory modules
import StatisticsPlaygroundLab from './modules/StatisticsPlaygroundLab';
import ProbabilityDistributionLab from './modules/ProbabilityDistributionLab';
import CorrelationRegressionLab from './modules/CorrelationRegressionLab';
import ReinforcementLearningLab from './modules/ReinforcementLearningLab';
import TransformerAttentionLab from './modules/TransformerAttentionLab';
import MLPBackpropLab from './modules/MLPBackpropLab';

// Existing local scikit-learn models
import LinearRegressionLab from './LinearRegressionLab';
import KMeansLab from './KMeansLab';
import KNNLab from './KNNLab';
import DecisionTreeLab from './DecisionTreeLab';
import PCALab from './PCALab';
import LogisticRegressionLab from './LogisticRegressionLab';
import RandomForestLab from './RandomForestLab';
import SVMLab from './SVMLab';
import NaiveBayesLab from './NaiveBayesLab';
import GradientDescentLab from './GradientDescentLab';
import PerceptronLab from './PerceptronLab';
import CNNLab from './CNNLab';
import AutoencoderLab from './AutoencoderLab';

import './LaboratoryStudio.css';

const LAB_PROGRESS_KEY = 'ailu_lab_progress_v2';

export default function LaboratoryStudio() {
  const { domain: routeDomain, labId: routeLabId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryDomain = searchParams.get('domain');
  const queryLab = searchParams.get('lab');

  const rawDomain = routeDomain || queryDomain;
  const rawLabId = routeLabId || queryLab;

  // Normalize domain parameter
  const normalizedDomain = useMemo(() => {
    if (!rawDomain) return null;
    const lower = rawDomain.toLowerCase();
    if (lower === 'ds' || lower === 'data-science') return 'data-science';
    if (lower === 'dl' || lower === 'deep-learning') return 'deep-learning';
    if (lower === 'ml' || lower === 'machine-learning') return 'machine-learning';
    return null;
  }, [rawDomain]);

  // Determine current active lab
  const activeLab = useMemo(() => {
    if (!rawLabId) return null;
    return getLabById(rawLabId);
  }, [rawLabId]);

  // Determine effective domain (from URL parameter or infer from active lab)
  const effectiveDomain = useMemo(() => {
    if (normalizedDomain) return normalizedDomain;
    if (activeLab) {
      if (activeLab.domain === 'data-science' || activeLab.domain === 'ds') return 'data-science';
      if (activeLab.domain === 'deep-learning' || activeLab.domain === 'dl') return 'deep-learning';
      if (activeLab.domain === 'machine-learning' || activeLab.domain === 'ml') return 'machine-learning';
    }
    return null;
  }, [normalizedDomain, activeLab]);

  // Short domain code for data lookups
  const shortDomain = useMemo(() => {
    if (effectiveDomain === 'data-science') return 'ds';
    if (effectiveDomain === 'deep-learning') return 'dl';
    if (effectiveDomain === 'machine-learning') return 'ml';
    return 'ml';
  }, [effectiveDomain]);

  // Progress state persisted in localStorage
  const [labStatusMap, setLabStatusMap] = useState(() => {
    try {
      const saved = localStorage.getItem(LAB_PROGRESS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {};
  });

  const handleToggleLabStatus = (labId) => {
    setLabStatusMap((prev) => {
      const current = prev[labId];
      const nextStatus = current === 'completed' ? 'in-progress' : 'completed';
      const updated = { ...prev, [labId]: nextStatus };
      try {
        localStorage.setItem(LAB_PROGRESS_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Experiments in current domain
  const domainExperiments = useMemo(() => {
    return getLabsByDomain(shortDomain);
  }, [shortDomain]);

  // Compute progress for each domain
  const domainProgress = useMemo(() => {
    const calc = (domKey) => {
      const list = getLabsByDomain(domKey);
      const total = list.length;
      const completed = list.filter((l) => labStatusMap[l.id] === 'completed').length;
      return { total, completed };
    };

    return {
      ds: calc('ds'),
      ml: calc('ml'),
      dl: calc('dl'),
      'data-science': calc('ds'),
      'machine-learning': calc('ml'),
      'deep-learning': calc('dl'),
    };
  }, [labStatusMap]);

  // SCENARIO 1: Master Laboratory Hub (/laboratory)
  if (!effectiveDomain && !rawLabId) {
    return (
      <LabLandingView
        onSelectDomain={(domainId) => {
          const target =
            domainId === 'ds' ? 'data-science' :
            domainId === 'ml' ? 'machine-learning' :
            domainId === 'dl' ? 'deep-learning' : domainId;
          navigate(`/laboratory/${target}`);
        }}
        progress={domainProgress}
      />
    );
  }

  // SCENARIO 2: Dedicated Domain Landing Page (/laboratory/data-science, etc.)
  if (effectiveDomain && !rawLabId) {
    return (
      <DomainLabLandingView
        domainKey={effectiveDomain}
        labStatusMap={labStatusMap}
        onToggleLabStatus={handleToggleLabStatus}
      />
    );
  }

  // SCENARIO 3: Interactive Customizable Lab Workspace (/laboratory/:domain/:labId)
  const renderActiveExperiment = () => {
    if (!activeLab) {
      return (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#94A3B8' }}>
          <h3>Experiment &quot;{rawLabId}&quot; Not Found</h3>
          <p>The selected experiment could not be loaded. Please return to the laboratory catalogue.</p>
          <button
            type="button"
            className="btn-domain-nav"
            style={{ marginTop: '1rem' }}
            onClick={() => navigate(`/laboratory/${effectiveDomain || 'data-science'}`)}
          >
            Return to Laboratory
          </button>
        </div>
      );
    }

    switch (activeLab.id) {
      // Data Science Labs
      case 'statistics-playground':
        return <StatisticsPlaygroundLab />;
      case 'probability-distributions':
        return <ProbabilityDistributionLab />;
      case 'correlation-regression':
        return <CorrelationRegressionLab />;

      // Reinforcement Learning Lab
      case 'rl-gridworld':
        return <ReinforcementLearningLab />;

      // Deep Learning Labs
      case 'transformer-attention':
        return <TransformerAttentionLab />;
      case 'mlp-backprop':
        return <MLPBackpropLab />;

      // scikit-learn models
      case 'linear-regression':
        return <LinearRegressionLab config={activeLab} />;
      case 'logistic-regression':
        return <LogisticRegressionLab config={activeLab} />;
      case 'kmeans':
        return <KMeansLab config={activeLab} />;
      case 'knn':
        return <KNNLab config={activeLab} />;
      case 'decision-tree':
        return <DecisionTreeLab config={activeLab} />;
      case 'random-forest':
        return <RandomForestLab config={activeLab} />;
      case 'svm':
        return <SVMLab config={activeLab} />;
      case 'naive-bayes':
        return <NaiveBayesLab config={activeLab} />;
      case 'pca':
        return <PCALab config={activeLab} />;
      case 'gradient-descent':
        return <GradientDescentLab config={activeLab} />;
      case 'perceptron':
        return <PerceptronLab config={activeLab} />;
      case 'cnn':
        return <CNNLab config={activeLab} />;
      case 'autoencoder':
        return <AutoencoderLab config={activeLab} />;
      default:
        return <LinearRegressionLab config={activeLab} />;
    }
  };

  const domainTitles = {
    ds: 'Data Science Laboratory',
    ml: 'Machine Learning Laboratory',
    dl: 'Deep Learning Laboratory',
    'data-science': 'Data Science Laboratory',
    'machine-learning': 'Machine Learning Laboratory',
    'deep-learning': 'Deep Learning Laboratory',
  };

  const targetDomainKey = effectiveDomain || 'machine-learning';

  return (
    <LabErrorBoundary
      domain={targetDomainKey}
      onBack={() => navigate(`/laboratory/${targetDomainKey}`)}
      onReset={() => window.location.reload()}
    >
      <CustomizableLabWorkspace
        domain={shortDomain}
        domainParamKey={targetDomainKey}
        domainTitle={domainTitles[targetDomainKey] || 'AI Laboratory'}
        experiments={domainExperiments}
        currentLabId={rawLabId}
        onSelectLab={(newLabId) => navigate(`/laboratory/${targetDomainKey}/${newLabId}`)}
        labStatusMap={labStatusMap}
        onToggleLabStatus={handleToggleLabStatus}
        stageTitle={activeLab?.title || 'Interactive Experiment'}
        stageSubtitle={activeLab?.description || ''}
        visualization={renderActiveExperiment()}
        onBackToLanding={() => navigate(`/laboratory/${targetDomainKey}`)}
        onBackToHub={() => navigate('/laboratory')}
      />
    </LabErrorBoundary>
  );
}
