import PrepPlanView from '../components/PrepPlanView';

export default function Prep({ prepSteps = [] }) {
  return <PrepPlanView prepSteps={prepSteps} />;
}
