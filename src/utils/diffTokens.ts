export type DiffToken = {
  value: string;
  type: "added" | "removed" | "unchanged";
};

/*
  TOKENIZE TEXT
*/
const tokenize = (text: string): string[] => {
  return text.match(/\w+|[^\s\w]/g) || [];
};

/*
  LCS-BASED TOKEN DIFF
*/
export const diffTokens = (
  oldText: string,
  newText: string
): {
  left: DiffToken[];
  right: DiffToken[];
} => {

  const oldTokens = tokenize(oldText);
  const newTokens = tokenize(newText);

  const m = oldTokens.length;
  const n = newTokens.length;

  /*
    DP TABLE
  */
  const dp: number[][] = Array.from(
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
    BACKTRACK
  */
  while (i > 0 && j > 0) {

    if (
      oldTokens[i - 1] ===
      newTokens[j - 1]
    ) {

      left.unshift({
        value: oldTokens[i - 1],
        type: "unchanged",
      });

      right.unshift({
        value: newTokens[j - 1],
        type: "unchanged",
      });

      i--;
      j--;

    } else if (
      dp[i - 1][j] >=
      dp[i][j - 1]
    ) {

      left.unshift({
        value: oldTokens[i - 1],
        type: "removed",
      });

      i--;

    } else {

      right.unshift({
        value: newTokens[j - 1],
        type: "added",
      });

      j--;
    }
  }

  /*
    REMAINING TOKENS
  */
  while (i > 0) {

    left.unshift({
      value: oldTokens[i - 1],
      type: "removed",
    });

    i--;
  }

  while (j > 0) {

    right.unshift({
      value: newTokens[j - 1],
      type: "added",
    });

    j--;
  }

  return {
    left,
    right,
  };
};