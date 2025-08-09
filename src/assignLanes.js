/**
 * Takes an array of items and assigns them to lanes based on start/end dates.
 * Items that do not overlap can share a lane.
 * @returns an array of lanes (each lane is an array of items).
 */
export default function assignLanes(items) {
  // non-mutating sort
  const sortedItems = [...items].sort(
    (a, b) => new Date(a.start) - new Date(b.start)
  );
  const lanes = [];

  function assignItemToLane(item) {
    for (const lane of lanes) {
      const last = lane[lane.length - 1];
      if (new Date(last.end) < new Date(item.start)) {
        lane.push(item);
        return;
      }
    }
    lanes.push([item]);
  }

  for (const item of sortedItems) {
    assignItemToLane(item);
  }
  return lanes;
}