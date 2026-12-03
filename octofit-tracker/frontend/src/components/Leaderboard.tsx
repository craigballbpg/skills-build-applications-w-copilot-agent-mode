import { useApiResource } from '../api/useApiResource.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardData = {
  leaderboard: Array<{
    teamName: string;
    totalPoints: number;
    rank: number;
  }>;
};

export default function Leaderboard() {
  const resource = useApiResource<LeaderboardData>('/api/leaderboard');
  const data = resource.status === 'success' ? resource.data : undefined;

  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      resource={resource}
      empty={data?.leaderboard.length === 0}
      emptyMessage="No rankings available yet."
    >
      <ol className="list-group list-group-numbered">
        {data?.leaderboard.map((entry) => (
          <li className="list-group-item d-flex justify-content-between" key={`${entry.rank}-${entry.teamName}`}>
            <span>{entry.teamName}</span>
            <span>{entry.totalPoints} points</span>
          </li>
        ))}
      </ol>
    </CapabilityCard>
  );
}
