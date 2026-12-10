"use client";

import { useOptimistic, useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { ArrowBigDown, ArrowBigUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { voteSuggestion } from "@/app/suggestions/actions";
import ConfirmationDialog from "@/components/ui/custom/ConfirmationDialog";
import type { UserVoteState, VoteDirection } from "@/app/db/types";

type VoteState = {
  upvotes: number;
  downvotes: number;
  userVote: UserVoteState;
};

function computeNextVoteState(
  current: VoteState,
  voteType: VoteDirection,
): VoteState {
  if (current.userVote === voteType) {
    return {
      upvotes: Math.max(0, current.upvotes - (voteType === 1 ? 1 : 0)),
      downvotes: Math.max(0, current.downvotes - (voteType === -1 ? 1 : 0)),
      userVote: 0,
    };
  }

  if (current.userVote === -voteType) {
    return {
      upvotes: Math.max(0, current.upvotes + (voteType === 1 ? 1 : -1)),
      downvotes: Math.max(0, current.downvotes + (voteType === -1 ? 1 : -1)),
      userVote: voteType,
    };
  }

  return {
    upvotes: current.upvotes + (voteType === 1 ? 1 : 0),
    downvotes: current.downvotes + (voteType === -1 ? 1 : 0),
    userVote: voteType,
  };
}

export default function SuggestionVoteButtons({
  suggestionId,
  initialUpvotes,
  initialDownvotes,
  initialUserVote,
  isAuthenticated,
}: {
  suggestionId: number;
  initialUpvotes: number;
  initialDownvotes: number;
  initialUserVote: UserVoteState;
  isAuthenticated: boolean;
}) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmSignIn, setConfirmSignIn] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [optimisticVote, applyOptimisticVote] = useOptimistic(
    {
      upvotes: initialUpvotes,
      downvotes: initialDownvotes,
      userVote: initialUserVote,
    },
    computeNextVoteState,
  );

  function handleVote(voteType: VoteDirection) {
    if (!isAuthenticated) {
      setConfirmSignIn(true);
      return;
    }

    if (isPending) return;

    setErrorMessage(null);

    startTransition(async () => {
      applyOptimisticVote(voteType);
      const result = await voteSuggestion(suggestionId, voteType);

      if (result.error) {
        setErrorMessage(result.error);
      }
    });
  }

  const voteOptions = [
    {
      direction: 1 as const,
      count: optimisticVote.upvotes,
      variant: "default" as const,
      label: "Upvote suggestion",
      Icon: ArrowBigUp,
    },
    {
      direction: -1 as const,
      count: optimisticVote.downvotes,
      variant: "destructive" as const,
      label: "Downvote suggestion",
      Icon: ArrowBigDown,
    },
  ];

  return (
    <>
      <div className="flex w-full flex-row gap-2">
        {voteOptions.map(({ direction, count, variant, label, Icon }) => {
          const isActive = optimisticVote.userVote === direction;
          return (
            <Button
              key={direction}
              type="button"
              variant={variant}
              disabled={isPending}
              aria-label={label}
              aria-pressed={isActive}
              onClick={() => handleVote(direction)}
              className={cn("flex-1 justify-start gap-0.5 p-2")}
            >
              <Icon className={cn(isActive && "fill-current")} />
              <span className="text-sm leading-none font-head font-medium select-none">
                {count}
              </span>
            </Button>
          );
        })}
        {errorMessage && (
          <p className="text-xs text-destructive text-right max-w-28">
            {errorMessage}
          </p>
        )}
      </div>
      <ConfirmationDialog
        open={confirmSignIn}
        onOpenChange={setConfirmSignIn}
        title="Sign in to vote?"
        description="You’ll return to these suggestions after signing in."
        confirmLabel="Continue to sign in"
        onConfirm={() => {
          const redirectTo = window.location.pathname + window.location.search;
          void signIn(undefined, { redirectTo });
        }}
      />
    </>
  );
}
