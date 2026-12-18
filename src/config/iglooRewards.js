// TODO: Temporary localStorage-based igloo rewards; move to backend user profile/rewards API later.
export const IGLOO_ITEMS = [
  { id: 'lantern', name: 'Đèn lồng băng', icon: 'mdi-lantern', color: '#FFD23F' },
  { id: 'blanket', name: 'Chăn ấm Bắc Cực', icon: 'mdi-bed-outline', color: '#4FC3F7' },
  { id: 'toy_bear', name: 'Gấu bông nhỏ', icon: 'mdi-teddy-bear', color: '#FFAB91' },
  { id: 'seal_friend', name: 'Bạn hải cẩu', icon: 'mdi-fish', color: '#81D4FA' },
  { id: 'arctic_fox', name: 'Bạn cáo tuyết', icon: 'mdi-paw', color: '#CE93D8' },
  { id: 'star_garland', name: 'Dây sao cực quang', icon: 'mdi-creation', color: '#A5D6A7' },
];

function storageKey(userId) {
  return `duckbear_igloo_unlocked_${userId}`;
}

export function getUnlockedIglooIds(userId) {
  if (!userId || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(storageKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function unlockNextIglooItem(userId) {
  if (!userId || typeof localStorage === 'undefined') return null;
  const unlocked = getUnlockedIglooIds(userId);
  const nextItem = IGLOO_ITEMS.find((item) => !unlocked.includes(item.id));
  if (!nextItem) return null;

  const updated = [...unlocked, nextItem.id];
  localStorage.setItem(storageKey(userId), JSON.stringify(updated));
  return nextItem;
}
