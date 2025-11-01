export interface PollOption {
  id: string;
  text: string;
  votes: number;
  isCorrect?: boolean; // For quizzes
}

export interface Poll {
  id: string;
  type: 'poll' | 'quiz';
  question: string;
  backgroundImage: string;
  options: PollOption[];
  totalVotes: number;
  hasVoted: boolean;
  userVotedOptionId?: string;
  isLiked: boolean;
  likesCount: number;
  createdAt: string;
  isOfficial?: boolean; // For quizzes
  xpReward?: number; // XP reward for correct answer in quiz
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
}

export interface PollFeedState {
  currentIndex: number;
  polls: Poll[];
  isLoading: boolean;
}
