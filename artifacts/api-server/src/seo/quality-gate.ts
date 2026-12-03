export type Inventory = { activeTournaments: number; verifiedVenues: number; localTeams: number; upcomingMatches: number };
export function isIndexable(inventory: Inventory, editorialApproved: boolean): boolean {
  const values = Object.values(inventory);
  if (!values.every(value => Number.isSafeInteger(value) && value >= 0)) throw new TypeError('Inventory counts must be non-negative integers');
  return editorialApproved && (inventory.activeTournaments >= 1 || inventory.verifiedVenues >= 1 || inventory.localTeams >= 3 || inventory.upcomingMatches >= 2);
}
