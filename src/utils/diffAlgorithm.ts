import type {
  DiffToken,
} from "../types/diff";

const tokenize = (
  text: string
): string[] => {

  return (
    text.match(/\w+|[^\s\w]/g) || []
  );
};

export const diffTokens = (
  oldText: string,
  newText: string
): {
  left: DiffToken[];
  right: DiffToken[];
} => {

  const oldTokens =
    tokenize(oldText);

  const newTokens =
    tokenize(newText);

  const m = oldTokens.length;
  const n = newTokens.length;

  /*
    DP TABLE FOR LCS
  */
  const dp: number[][] =
    Array.from(
      { length: m + 1 },
      () => Array(n + 1).fill(0)
    );

  /*
    BUILD LCS TABLE
  */
  for (let i = 1; i <= m; i++) {

    for (let j = 1; j <= n; j++) {

      if (
        oldTokens[i - 1] ===
        newTokens[j - 1]
      ) {

        dp[i][j] =
          dp[i - 1][j - 1] + 1;

      } else {

        dp[i][j] = Math.max(
          dp[i - 1][j],
          dp[i][j - 1]
        );
      }
    }
  }

  const left: DiffToken[] = [];
  const right: DiffToken[] = [];

  let i = m;
  let j = n;

  /*
    BACKTRACK THROUGH DP TABLE
  */
  while (i > 0 && j > 0) {

    if (
      oldTokens[i - 1] ===
      newTokens[j - 1]
    ) {

      left.unshift({
        token: oldTokens[i - 1],
        type: "unchanged",
      });

      right.unshift({
        token: newTokens[j - 1],
        type: "unchanged",
      });

      i--;
      j--;

    } else if (
      dp[i - 1][j] >=
      dp[i][j - 1]
    ) {

      left.unshift({
        token: oldTokens[i - 1],
        type: "removed",
      });

      i--;

    } else {

      right.unshift({
        token: newTokens[j - 1],
        type: "added",
      });

      j--;
    }
  }

  /*
    REMAINING REMOVED TOKENS
  */
  while (i > 0) {

    left.unshift({
      token: oldTokens[i - 1],
      type: "removed",
    });

    i--;
  }

  /*
    REMAINING ADDED TOKENS
  */
  while (j > 0) {

    right.unshift({
      token: newTokens[j - 1],
      type: "added",
    });

    j--;
  }

  return {
    left,
    right,
  };
};