import { Types } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

type ServiceError = Error & { status: number };

function serviceError(message: string, status: number): ServiceError {
  return Object.assign(new Error(message), { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readObjectId(value: unknown, field: string): string {
  if (typeof value !== 'string' || !/^[\da-f]{24}$/i.test(value)) {
    throw serviceError(`${field} must be a valid ID`, 400);
  }
  return value;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw serviceError('Activity details are required', 400);

  const userId = readObjectId(input.userId, 'userId');
  const teamId = readObjectId(input.teamId, 'teamId');
  if (typeof input.type !== 'string' || !input.type.trim()) {
    throw serviceError('Activity type is required', 400);
  }
  if (typeof input.minutes !== 'number' || !Number.isFinite(input.minutes) || input.minutes <= 0) {
    throw serviceError('Minutes must be a positive number', 400);
  }

  const [user, team] = await Promise.all([User.findById(userId).select('_id'), Team.findById(teamId).select('_id')]);
  if (!user) throw serviceError('User not found', 404);
  if (!team) throw serviceError('Team not found', 404);

  return Activity.create({
    user: user._id,
    team: team._id,
    type: input.type.trim(),
    minutes: input.minutes,
    points: input.minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw serviceError('Team details are required', 400);

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const mascot = typeof input.mascot === 'string' ? input.mascot.trim() : '';
  if (!name) throw serviceError('Team name is required', 400);
  if (!mascot) throw serviceError('Team mascot is required', 400);

  const rawMembers = input.members ?? [];
  if (!Array.isArray(rawMembers)) throw serviceError('Team members must be an array of user IDs', 400);
  const memberIds = rawMembers.map((memberId) => readObjectId(memberId, 'memberId'));
  const uniqueMemberIds = [...new Set(memberIds)];
  const existingMembers = await User.find({ _id: { $in: uniqueMemberIds } }).select('_id').lean();
  if (existingMembers.length !== uniqueMemberIds.length) {
    throw serviceError('One or more team members were not found', 404);
  }

  return Team.create({ name, mascot, members: memberIds });
}

export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().select('_id name').lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const pointsByTeam = new Map(totals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: pointsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

function focusForActivity(type: string): string {
  const normalizedType = type.trim().toLowerCase();
  if (['run', 'walk', 'cycle'].includes(normalizedType)) return 'endurance';
  return normalizedType;
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) throw serviceError('User not found', 404);

  const [recentActivities, workouts] = await Promise.all([
    Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(1).select('type').lean(),
    Workout.find().lean(),
  ]);
  const goal = typeof user.fitnessGoal === 'string' ? user.fitnessGoal.trim().toLowerCase() : '';
  const recentFocus = recentActivities[0] ? focusForActivity(recentActivities[0].type) : '';

  return workouts
    .map((workout, index) => {
      const workoutFocus = workout.focus.trim().toLowerCase();
      const matchesGoal = Boolean(goal) && workoutFocus === goal;
      const matchesRecentActivity = Boolean(recentFocus) && workoutFocus === recentFocus;
      const reason = matchesGoal
        ? `Recommended to support your ${user.fitnessGoal} goal${matchesRecentActivity ? ` and recent ${recentActivities[0].type} activity` : ''}.`
        : matchesRecentActivity
          ? `Recommended based on your recent ${recentActivities[0].type} activity.`
          : `Recommended to complement your ${user.fitnessGoal} fitness goal.`;
      return { workout, index, priority: matchesGoal ? 0 : matchesRecentActivity ? 1 : 2, reason };
    })
    .sort((left, right) => left.priority - right.priority || left.index - right.index)
    .map(({ workout, reason }) => ({ ...workout, reason }));
}

export { User };
