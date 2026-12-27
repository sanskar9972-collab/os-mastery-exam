import type { TopicId } from '../types/os';

export type LabId = 'cpu' | 'banker' | 'memory' | 'disk' | 'distributed';

export const VALID_LAB_IDS: readonly LabId[] = [
  'cpu',
  'banker',
  'memory',
  'disk',
  'distributed',
] as const;

export type AppRoute =
  | { view: 'dashboard' }
  | { view: 'topic'; topicId?: TopicId; lectureId?: string }
  | { view: 'notes'; topicId?: TopicId; lectureId?: string }
  | { view: 'practice'; paperId?: string; setId?: string }
  | { view: 'vault' }
  | { view: 'labs'; labId?: LabId };

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function parseRoute(pathname: string, validTopicIds: TopicId[]): AppRoute {
  const cleanPath = (pathname || '/').split(/[?#]/)[0];
  const segments = cleanPath
    .split('/')
    .filter((seg) => seg.length > 0)
    .map(safeDecode);

  if (segments.length === 0) {
    return { view: 'dashboard' };
  }

  const head = segments[0].toLowerCase();

  if (head === 'classroom') {
    const rawTopicId = segments[1];
    const rawLectureId = segments[2];
    if (rawTopicId && validTopicIds.includes(rawTopicId as TopicId)) {
      return rawLectureId
        ? { view: 'topic', topicId: rawTopicId as TopicId, lectureId: rawLectureId }
        : { view: 'topic', topicId: rawTopicId as TopicId };
    }
    return { view: 'topic' };
  }

  if (head === 'notes') {
    const rawTopicId = segments[1];
    const rawLectureId = segments[2];
    if (rawTopicId && validTopicIds.includes(rawTopicId as TopicId)) {
      return rawLectureId
        ? { view: 'notes', topicId: rawTopicId as TopicId, lectureId: rawLectureId }
        : { view: 'notes', topicId: rawTopicId as TopicId };
    }
    return { view: 'notes' };
  }

  if (head === 'practice') {
    const sub = segments[1]?.toLowerCase();
    const targetId = segments[2];
    if (sub === 'paper' && targetId) {
      return { view: 'practice', paperId: targetId };
    }
    if (sub === 'set' && targetId) {
      return { view: 'practice', setId: targetId };
    }
    return { view: 'practice' };
  }

  if (head === 'problems' || head === 'vault') {
    return { view: 'vault' };
  }

  if (head === 'labs') {
    const rawLabId = segments[1]?.toLowerCase();
    if (rawLabId && (VALID_LAB_IDS as readonly string[]).includes(rawLabId)) {
      return { view: 'labs', labId: rawLabId as LabId };
    }
    return { view: 'labs' };
  }

  return { view: 'dashboard' };
}

export function buildRoutePath(route: AppRoute): string {
  switch (route.view) {
    case 'dashboard':
      return '/';
    case 'topic':
      if (route.topicId && route.lectureId) {
        return `/classroom/${encodeURIComponent(route.topicId)}/${encodeURIComponent(route.lectureId)}`;
      }
      if (route.topicId) {
        return `/classroom/${encodeURIComponent(route.topicId)}`;
      }
      return '/classroom';
    case 'notes':
      if (route.topicId && route.lectureId) {
        return `/notes/${encodeURIComponent(route.topicId)}/${encodeURIComponent(route.lectureId)}`;
      }
      if (route.topicId) {
        return `/notes/${encodeURIComponent(route.topicId)}`;
      }
      return '/notes';
    case 'practice':
      if (route.paperId) {
        return `/practice/paper/${encodeURIComponent(route.paperId)}`;
      }
      if (route.setId) {
        return `/practice/set/${encodeURIComponent(route.setId)}`;
      }
      return '/practice';
    case 'vault':
      return '/problems';
    case 'labs':
      return route.labId ? `/labs/${encodeURIComponent(route.labId)}` : '/labs';
  }
}

export function pushRoute(route: AppRoute, replace = false): void {
  if (typeof window === 'undefined' || !window.history) return;
  const targetPath = buildRoutePath(route);
  if (replace) {
    if (window.location.pathname !== targetPath) {
      window.history.replaceState({ route }, '', targetPath);
    }
    return;
  }
  if (window.location.pathname !== targetPath) {
    window.history.pushState({ route }, '', targetPath);
  }
}
