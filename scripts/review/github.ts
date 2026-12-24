interface CommentTarget {
  readonly repository: string;
  readonly pullRequest: string;
  readonly token: string;
}

export async function postComment(target: CommentTarget, body: string): Promise<void> {
  const url = `https://api.github.com/repos/${target.repository}/issues/${target.pullRequest}/comments`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${target.token}`,
    },
    body: JSON.stringify({ body }),
  });
  if (!response.ok) {
    throw new Error(`Posting the review comment failed with HTTP ${response.status}`);
  }
}
