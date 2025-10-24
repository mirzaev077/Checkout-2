import { createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";


const initialState = {
  items: [],
};

const basketSlice = createSlice({
  name: "basket",
  initialState,
  reducers: {
    addToBasket: (state, action) => {
      const existingItem = state.items.find((item) => item.id === action.payload.id);
      if (existingItem) {
        existingItem.quantity += 1;
        toast.success('Muvofaqqiyatli qoshildi bich!')
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }
    },

    removeBasket: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },

    removeAll: (state) => {
      state.items = [];
    },

    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find((i) => i.id === id);
      if (item && quantity > 0) {
        item.quantity = quantity;
      }
    },
  },
});

export const { addToBasket, removeBasket, removeAll, updateQuantity } = basketSlice.actions;
export default basketSlice.reducer;
