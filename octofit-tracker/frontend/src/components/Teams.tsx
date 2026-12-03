import { useApiResource } from '../api/useApiResource.js';
import { CapabilityCard } from './CapabilityCard.js';

type TeamList = {
  teams: Array<{
    _id?: string;
    name: string;
    mascot?: string;
    members?: string[];
  }>;
};

export default function Teams() {
  const resource = useApiResource<TeamList>('/api/teams');
  const data = resource.status === 'success' ? resource.data : undefined;

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      resource={resource}
      empty={data?.teams.length === 0}
      emptyMessage="No teams yet."
    >
      <ul className="list-group">
        {data?.teams.map((team, index) => (
          <li className="list-group-item" key={team._id ?? `${team.name}-${index}`}>
            <strong>{team.name}</strong>
            {team.mascot && <span> - {team.mascot}</span>}
            {team.members && <p className="mb-0">Members: {team.members.join(', ') || 'None'}</p>}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
