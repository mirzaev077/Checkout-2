import { createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";


const initialState = {
    products: [],
};


const favouriteSlice = createSlice({
    name: "favourtie",
    initialState,
    reducers: {
        addToFavourite: (state, action) => {
            const existingItem = state.products.find((product) => product.id === action.payload.id)
            if (existingItem) {
                toast.success("Muvofaqqiyatli qoshildi")
                state.products = state.products.filter((product) => product.id !== action.payload)
                console.log("Favourite:", existingItem);
                
            } 
        },
        reshreshAll: (state) => {
            state.products = []
        }
    },
    

});


export const {addToFavourite, reshreshAll} = favouriteSlice.actions;
export default favouriteSlice.reducer