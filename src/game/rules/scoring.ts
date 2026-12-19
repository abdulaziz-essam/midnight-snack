import { STARS } from '../../constants/game';

export const starsForSpotted = (spotted: number) => {
  if (spotted === 0) return STARS.max;
  if (spotted <= STARS.goodSpottedLimit) return STARS.max - 1;
  return 1;
};
