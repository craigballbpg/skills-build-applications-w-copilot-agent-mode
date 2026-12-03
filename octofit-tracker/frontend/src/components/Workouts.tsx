import { useApiResource } from '../api/useApiResource.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestions = {
  suggestions: Array<{
    _id?: string;
    title: string;
    focus?: string;
    minutes?: number;
    difficulty?: string;
    reason?: string;
  }>;
};

export default function Workouts() {
  const userEmail = 'mona@example.com';
  const resource = useApiResource<WorkoutSuggestions>(
    `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
  );
  const data = resource.status === 'success' ? resource.data : undefined;

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      resource={resource}
      empty={data?.suggestions.length === 0}
      emptyMessage="No workout suggestions available."
    >
      <ul className="list-group">
        {data?.suggestions.map((workout, index) => (
          <li className="list-group-item" key={workout._id ?? `${workout.title}-${index}`}>
            <strong>{workout.title}</strong>
            {workout.focus && <span> - {workout.focus}</span>}
            {workout.minutes !== undefined && <span> ({workout.minutes} minutes)</span>}
            {workout.difficulty && <span>, {workout.difficulty}</span>}
            {workout.reason && <p className="mb-0">{workout.reason}</p>}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
