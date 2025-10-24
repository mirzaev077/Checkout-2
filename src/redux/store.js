import { configureStore, combineReducers } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage"; // localStorage
import { persistReducer, persistStore } from "redux-persist";
import basketReducer from "./slices/basketSlice";
import favouriteReducer from "./slices/favoriteSlice"
const persistConfig = {
  key: "root",
  storage,
  whitelist: ["basket", "products"], // faqat counterni saqlaymiz
};

const rootReducer = combineReducers({
  basket: basketReducer,
  favourite: favouriteReducer
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // persist uchun kerak
    }),
});

export const persistor = persistStore(store);
