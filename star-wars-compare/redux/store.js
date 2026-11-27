import { createStore } from 'redux';
import { compareReducer } from './reducer';

export const store = createStore(compareReducer);
export default store;