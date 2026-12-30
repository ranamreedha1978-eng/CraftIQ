import type { Difficulty } from '../types/game';
import easyModeImg from '../assets/images/mc_mode_easy_1796376409289.jpg';
import normalModeImg from '../assets/images/mc_mode_normal_1796376408364.jpg';
import hardModeImg from '../assets/images/mc_mode_hard_1796376411582.jpg';

export const MODE_IMAGES: Record<Difficulty, string> = {
  easy: easyModeImg,
  normal: normalModeImg,
  hard: hardModeImg,
};
