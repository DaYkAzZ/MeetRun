// Types de base MeetRun

export type Sport = "running" | "cycling" | "hiking" | "walking" | "swimming";

export type SkillLevel = "beginner" | "intermediate" | "advanced" | "expert";

export type Gender = "male" | "female" | "other" | "prefer_not_to_say";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  bio?: string;
  city?: string;
  gender?: Gender;
  birth_year?: number;
  verified: boolean;
  created_at: string;
  sports: UserSport[];
}

export interface UserSport {
  sport: Sport;
  skill_level: SkillLevel;
  // Running/Walking : pace en min/km
  pace_min_per_km?: number;
  // Cycling : vitesse moyenne en km/h
  avg_speed_kmh?: number;
  // Distance hebdomadaire
  weekly_km?: number;
}

export interface Outing {
  id: string;
  creator_id: string;
  creator: User;
  sport: Sport;
  title: string;
  description?: string;
  date: string;
  time: string;
  duration_minutes: number;
  distance_km?: number;
  meeting_point: string;
  meeting_point_lat: number;
  meeting_point_lng: number;
  max_participants: number;
  current_participants: number;
  skill_level: SkillLevel;
  gender_filter?: Gender;
  status: "open" | "full" | "cancelled" | "completed";
  created_at: string;
}

export interface Match {
  id: string;
  outing_id: string;
  outing: Outing;
  user_id: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
}
