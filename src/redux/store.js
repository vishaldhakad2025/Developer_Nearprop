import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import propertyReducer from './slices/propertySlice';
import propertyUpdateReducer from './slices/propertyUpdateSlice';
import subscriptionPlansReducer from './slices/subscriptionPlanSlice';
import couponReducer from './slices/couponSlice';
import chatReducer from './slices/chatSlice';
import reelReducer from './slices/reelSlice';
import districtReducer from './slices/districtSlice';
import visitReducer from "./slices/visitSlice";
import advertisementReducer from "./slices/advertisementSlice";
import reviewReducer from './slices/reviewSlice';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    property: propertyReducer,
    propertyUpdates: propertyUpdateReducer,
    subscriptionPlans: subscriptionPlansReducer,
    coupons: couponReducer,
    chat: chatReducer,
    reel: reelReducer,
    districts: districtReducer,
    visits: visitReducer,
    advertisements: advertisementReducer,
        reviews: reviewReducer,
   
  },
});
