export interface QuestObjectiveDefinition {
  description: string;
  target: number;
  itemId?: string;
  flag?: string;
}

export interface QuestReward {
  experience: number;
  currency: number;
  items: Record<string, number>;
  maxHealth?: number;
  maxVeyra?: number;
}

export interface QuestDefinition {
  id: string;
  title: string;
  description: string;
  giver: string;
  turnInNpc?: string;
  objectives: Record<string, QuestObjectiveDefinition>;
  rewards: QuestReward;
}
