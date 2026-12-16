import { BlueprintView, ViewId } from '../../types/blueprint';
import { view01Overview } from './view01Overview';
import { view02DataFlow } from './view02DataFlow';
import { view03Backend } from './view03Backend';
import { view04Ingestion } from './view04Ingestion';
import { view05DetectionML } from './view05DetectionML';
import { view06Storage } from './view06Storage';
import { view07WorkflowRBAC } from './view07WorkflowRBAC';
import { view08Security } from './view08Security';
import { view09Frontend } from './view09Frontend';
import { view10Deployment } from './view10Deployment';
import { view11MvpAdvanced } from './view11MvpAdvanced';

export const BLUEPRINT_VIEWS: BlueprintView[] = [
  view01Overview,
  view02DataFlow,
  view03Backend,
  view04Ingestion,
  view05DetectionML,
  view06Storage,
  view07WorkflowRBAC,
  view08Security,
  view09Frontend,
  view10Deployment,
  view11MvpAdvanced,
];

export const VIEW_BY_ID: Record<ViewId, BlueprintView> = BLUEPRINT_VIEWS.reduce(
  (acc, view) => {
    acc[view.id] = view;
    return acc;
  },
  {} as Record<ViewId, BlueprintView>
);
