import { getReadingForDateWithLinks, type SumarioLinkLike } from './dateNavigationCore';
import { getTodayInAppTimeZone } from './localDate';

export function getTodayReading(links: SumarioLinkLike[], now = new Date()) {
  return getReadingForDateWithLinks(getTodayInAppTimeZone(now), links);
}
