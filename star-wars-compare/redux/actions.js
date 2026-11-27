export const TOGGLE_COMPARE = 'TOGGLE_COMPARE';
export const CLEAR_COMPARE = 'CLEAR_COMPARE';

export const toggleCompare = (unit) => ({
  type: TOGGLE_COMPARE,
  payload: unit,
});

export const clearCompare = () => ({
  type: CLEAR_COMPARE,
});