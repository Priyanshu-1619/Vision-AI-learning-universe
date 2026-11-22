import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Network, BookOpen, AlertCircle } from 'lucide-react';
import { fetchConcept } from '../../api/client';
import { useConcepts } from '../../hooks/useConcepts';
import {
  markConceptExplored,
  resolveConceptLinks,
} from '../../concept-engine/ConceptEngine';
import { markTopicStarted } from '../../services/roadmapProgressService';
import { getMathTopicForConcept } from '../mathematics/mathConfig';
import { getLabIdForConcept } from '../../utils/labEngine';
import { getInsideModelTabForConcept } from '../../utils/neuralEngine';
import { getEvolutionTargetForConcept } from '../evolution/evolutionData';
import {
  getBreakItScenarioForConcept,
  getWhatIfExpForConcept,
} from '../experiments/breakItConfig';
import {
  getConceptLearningProfile,
  CONCEPT_ALIASES,
} from '../../data/conceptContentService';
import {
  getTopicById,
  ALL_ROADMAP_TOPICS,
} from '../../data/roadmapsData';

// Master 3-Column Reusable Learning Workspace
import TopicLearningWorkspace from '../learning/TopicLearningWorkspace';

import Card from '../common/Card';
import Button from '../common/Button';
import Loading from '../common/Loading';
import './ConceptDetail.css';

export default function ConceptDetail() {
  const { id: rawId } = useParams();
  const navigate = useNavigate();
  const { concepts, loading: listLoading } = useConcepts();

  // Resolve alias if present (e.g. standard-deviation -> ds-standard-deviation, transformers -> transformer)
  const id = useMemo(() => CONCEPT_ALIASES[rawId] || rawId, [rawId]);

  const [fetchResult, setFetchResult] = useState({ id: null, data: null });

  useEffect(() => {
    let cancelled = false;

    fetchConcept(id).then((data) => {
      if (!cancelled) {
        setFetchResult({
          id,
          data: data && data.id === id ? data : null,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const detailLoading = fetchResult.id !== id;
  const fetchedConcept = fetchResult.id === id ? fetchResult.data : null;

  // Resolve concept from API or from catalog
  const rawConcept = useMemo(() => {
    if (fetchedConcept) return fetchedConcept;
    return (
      concepts.find((c) => c.id === id) ||
      concepts.find((c) => c.id === rawId) ||
      concepts.find((c) => c.title?.toLowerCase() === rawId?.replace(/-/g, ' ').toLowerCase()) ||
      getTopicById(id) ||
      getTopicById(rawId) ||
      ALL_ROADMAP_TOPICS.find(
        (t) => t.id === id || t.slug === id || t.id === rawId || t.slug === rawId
      ) ||
      null
    );
  }, [fetchedConcept, concepts, id, rawId]);

  // Enrich with full structured pedagogical profile
  const concept = useMemo(() => {
    if (!rawConcept) return null;
    return getConceptLearningProfile(rawConcept);
  }, [rawConcept]);

  // Track exploration & progress
  useEffect(() => {
    if (concept?.id) {
      markConceptExplored(concept.id);
      markTopicStarted(concept.id, concept.domain || 'data-science');
      window.scrollTo(0, 0);
    }
  }, [concept?.id, concept?.domain]);

  // All concepts in this domain for curriculum navigation
  const domainConcepts = useMemo(() => {
    if (!concept?.domain) return concepts;
    return concepts.filter((c) => c.domain === concept.domain);
  }, [concepts, concept?.domain]);

  // Compute previous and next concepts within this domain's curriculum
  const { prevConcept, nextConcept } = useMemo(() => {
    if (!concept) return { prevConcept: null, nextConcept: null };
    let list = domainConcepts && domainConcepts.length > 0 ? domainConcepts : [];
    let idx = list.findIndex((c) => c.id === concept.id || c.slug === concept.slug);
    if (idx === -1) {
      list = ALL_ROADMAP_TOPICS.filter((t) => t.domain === concept.domain);
      idx = list.findIndex(
        (t) => t.id === concept.id || t.slug === concept.slug || t.id === rawId
      );
    }
    return {
      prevConcept: idx > 0 ? list[idx - 1] : null,
      nextConcept: idx !== -1 && idx < list.length - 1 ? list[idx + 1] : null,
    };
  }, [concept, domainConcepts, rawId]);

  if (detailLoading || (!concept && listLoading)) {
    return <Loading text="Loading interactive lesson workspace..." />;
  }

  if (!concept) {
    return (
      <div className="concept-detail-not-found fade-in">
        <Card className="concept-not-found-card" hoverable={false}>
          <div className="concept-not-found__icon">
            <AlertCircle size={36} />
          </div>
          <h2>Concept Not Found</h2>
          <p>
            No topic matching <code>{rawId}</code> exists in the curriculum catalog.
          </p>
          <div className="concept-not-found-actions">
            <Button icon={Network} onClick={() => navigate('/knowledge-graph')}>
              Explore Knowledge Graph
            </Button>
            <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const mathTopicId = getMathTopicForConcept(concept.id);
  const labId = getLabIdForConcept(concept.id);
  const insideModelTab = getInsideModelTabForConcept(concept.id);
  const evolutionTarget = getEvolutionTargetForConcept(concept.id);
  const breakItScenario = getBreakItScenarioForConcept(concept.id);
  const whatIfExp = getWhatIfExpForConcept(concept.id);

  return (
    <TopicLearningWorkspace
      concept={concept}
      prevTopic={prevConcept}
      nextTopic={nextConcept}
      domainConcepts={domainConcepts}
      labId={labId}
      mathTopicId={mathTopicId}
      insideModelTab={insideModelTab}
      breakItScenario={breakItScenario}
      whatIfExp={whatIfExp}
      evolutionTarget={evolutionTarget}
    />
  );
}
