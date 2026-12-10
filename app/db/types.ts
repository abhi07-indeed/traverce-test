export type VoteDirection = 1 | -1;
export type UserVoteState = VoteDirection | 0;

export type CastVoteResult = {
  upvotes: number;
  downvotes: number;
  user_vote: UserVoteState;
};

export type NewSuggestion = {
  user_id: string;
  username: string;
  user_profile: string | null;
  description: string;
  upvotes: 0;
  downvotes: 0;
  tags: string[];
  status: "pending";
};
