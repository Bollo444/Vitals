import { z } from 'zod';

export const MENU_PROMOTION_CACHE_KEY = '[LocalStorageKey] MenuPromotionKeys';
export const MENU_PROMOTION_PREFIX = 'MenuPromotionItem';

export type MenuPromotionCache = Record<string, MenuPromotionState>;
const menuPromotionConfigSchema = z.object({
  enabled: z.boolean(),
  version: z.number(),
});
export type MenuPromotionConfig = z.infer<typeof menuPromotionConfigSchema>;
export interface MenuPromotionState {
  clicked: boolean;
  version: number;
}

export const getMenuPromotionConfig = (
  hyp: Record<string, unknown>,
  menuId: string
) =>
  menuPromotionConfigSchema.safeParse(
    hyp[`${MENU_PROMOTION_PREFIX}${menuId}`]
  ).data;

export const applyMenuPromotionConfig = (
  cache: MenuPromotionCache,
  menuId: string,
  config: MenuPromotionConfig,
  transparentChanged: boolean
) => {
  const previous = cache[menuId];

  if (!config.enabled) {
    return cache;
  }

  return {
    ...cache,
    [menuId]: {
      clicked:
        transparentChanged || !previous || previous.version !== config.version
          ? false
          : previous.clicked,
      version: config.version,
    },
  };
};
