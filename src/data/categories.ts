import { NodeCategory } from '../types/blueprint';

export interface CategoryMeta {
  id: NodeCategory;
  label: string;
  color: string;
  glow: string;
  description: string;
}

export const CATEGORY_META: Record<NodeCategory, CategoryMeta> = {
  source: {
    id: 'source',
    label: 'Log Sources & Simulator',
    color: '#22D3EE',
    glow: '#0891B2',
    description: 'External apps, servers, and the safe log simulator sending events.',
  },
  pipeline: {
    id: 'pipeline',
    label: 'Ingestion & Stream Pipeline',
    color: '#38BDF8',
    glow: '#0284C7',
    description: 'Gateway, Redis Streams buffer, normalization, redaction, and routing.',
  },
  detection: {
    id: 'detection',
    label: 'Rule Engine & Correlation',
    color: '#4C8DFF',
    glow: '#2563EB',
    description: 'Deterministic rules, correlation grouping, and explainable risk scoring.',
  },
  ml: {
    id: 'ml',
    label: 'ML Anomaly Detection',
    color: '#A78BFA',
    glow: '#7C3AED',
    description: 'Optional Isolation Forest model surfacing unusual statistical patterns.',
  },
  storage: {
    id: 'storage',
    label: 'Data Stores',
    color: '#3FB68B',
    glow: '#059669',
    description: 'PostgreSQL (state), OpenSearch (events/search), and Redis (streams/cache).',
  },
  backend: {
    id: 'backend',
    label: 'FastAPI Modular Monolith',
    color: '#60A5FA',
    glow: '#3B82F6',
    description: 'Single Python codebase running API, pipeline, worker, and beat roles.',
  },
  frontend: {
    id: 'frontend',
    label: 'React + TS Dashboard',
    color: '#2DD4BF',
    glow: '#0D9488',
    description: 'Analyst SPA for triage, investigation, log exploration, and admin.',
  },
  security: {
    id: 'security',
    label: 'Security & Auth Controls',
    color: '#F59E0B',
    glow: '#D97706',
    description: 'Argon2id, JWT/refresh rotation, 4-role RBAC, API keys, rate limiting.',
  },
  governance: {
    id: 'governance',
    label: 'Audit, Alerts & Incident Ops',
    color: '#F0524F',
    glow: '#DC2626',
    description: 'Alert triage, incident lifecycle, hash-chained audit trail, reports.',
  },
  infra: {
    id: 'infra',
    label: 'Deployment & Observability',
    color: '#8B97AD',
    glow: '#475569',
    description: 'Docker Compose topology, health checks, metrics, Mailpit, and ADV ops.',
  },
};

export const EDGE_KIND_COLORS: Record<string, string> = {
  data: '#22D3EE',
  control: '#60A5FA',
  storage: '#3FB68B',
  alert: '#F59E0B',
  security: '#A78BFA',
};
