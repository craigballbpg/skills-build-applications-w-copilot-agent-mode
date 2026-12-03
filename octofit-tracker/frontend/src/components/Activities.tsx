import { useApiResource } from '../api/useApiResource.js';
import { CapabilityCard } from './CapabilityCard.js';

type ActivityList = {
  activities: Array<{
    _id?: string;
    type: string;
    minutes: number;
    points: number;
  }>;
};

export default function Activities() {
  const resource = useApiResource<ActivityList>('/api/activities');
  const data = resource.status === 'success' ? resource.data : undefined;

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      resource={resource}
      empty={data?.activities.length === 0}
      emptyMessage="No activities yet."
    >
      <ul className="list-group">
        {data?.activities.map((activity, index) => (
          <li className="list-group-item" key={activity._id ?? `${activity.type}-${index}`}>
            <strong>{activity.type}</strong>: {activity.minutes} minutes, {activity.points} points
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
