export interface GitHubReleaseAsset {
  name: string;
  browser_download_url: string;
  digest?: string | null;
}

export interface GitHubRelease {
  tag_name: string;
  html_url: string;
  assets: GitHubReleaseAsset[];
}

const LATEST_RELEASE_URL =
  'https://api.github.com/repos/Lukilion/lifelines/releases/latest';
const RELEASE_DOWNLOAD_PREFIX =
  'https://github.com/Lukilion/lifelines/releases/download/';

export async function fetchLatestRelease(): Promise<GitHubRelease | null> {
  const response = await fetch(LATEST_RELEASE_URL, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`GitHub returned HTTP ${response.status}`);
  }

  const value: unknown = await response.json();
  if (!value || typeof value !== 'object') {
    throw new Error('GitHub returned invalid release data');
  }
  const release = value as Partial<GitHubRelease>;
  if (
    typeof release.tag_name !== 'string' ||
    typeof release.html_url !== 'string' ||
    !Array.isArray(release.assets)
  ) {
    throw new Error('GitHub release is missing required fields');
  }
  const assets = release.assets.filter(
    (asset): asset is GitHubReleaseAsset =>
      !!asset &&
      typeof asset === 'object' &&
      typeof asset.name === 'string' &&
      typeof asset.browser_download_url === 'string' &&
      asset.browser_download_url.startsWith(RELEASE_DOWNLOAD_PREFIX)
  );
  return { tag_name: release.tag_name, html_url: release.html_url, assets };
}

export function findReleaseApk(release: GitHubRelease): GitHubReleaseAsset | null {
  return (
    release.assets.find((asset) => {
      const name = asset.name.toLowerCase();
      return (
        name.endsWith('.apk') &&
        name.includes('lifelines') &&
        !name.includes('unsigned') &&
        !name.includes('debug')
      );
    }) ?? null
  );
}

export function isNewerVersion(latestTag: string, currentVersion: string): boolean {
  const parse = (value: string): number[] | null => {
    const match = value.trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/);
    return match ? match.slice(1, 4).map(Number) : null;
  };
  const latest = parse(latestTag);
  const current = parse(currentVersion);
  if (!latest || !current) {
    throw new Error('Release versions must use a three-part version such as 1.2.3');
  }
  for (let index = 0; index < 3; index += 1) {
    if (latest[index] !== current[index]) return latest[index] > current[index];
  }
  return false;
}
