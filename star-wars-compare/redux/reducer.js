import { TOGGLE_COMPARE, CLEAR_COMPARE } from './actions';

const initialState = {
  compareList: [], // до 3 об'єктів однієї категорії
};

export const compareReducer = (state = initialState, action) => {
  switch (action.type) {
    case TOGGLE_COMPARE: {
      const unit = action.payload;
      const exists = state.compareList.some((item) => item.uid === unit.uid);

      if (exists) {
        return {
          ...state,
          compareList: state.compareList.filter((item) => item.uid !== unit.uid),
        };
      }

      // Якщо користувач обрав об'єкт іншої категорії — починаємо нове порівняння для цієї категорії
      if (
        state.compareList.length > 0 &&
        state.compareList[0].category !== unit.category
      ) {
        return {
          ...state,
          compareList: [unit],
        };
      }

      // Обмежуємо до 3 об'єктів одночасно, щоб таблиця зручно читалася на екрані телефону
      const updated = [...state.compareList, unit].slice(-3);
      return {
        ...state,
        compareList: updated,
      };
    }

    case CLEAR_COMPARE:
      return {
        ...state,
        compareList: [],
      };

    default:
      return state;
  }
};