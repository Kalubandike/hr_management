import {
  configureStore,
  // createSerializableStateInvariantMiddleware,
} from "@reduxjs/toolkit";
import appReducer from "./reducers/appReducer";
import userReducer from "./reducers/userReducer";
import {
  employeeReducer,
  contractReducer,
  documentReducer,
  rbacReducer,
  organizationReducer,
  auditReducer,
} from "./slices/userAppSlice";

// const serializableMiddleware = createSerializableStateInvariantMiddleware({
//   isSerializable: () => false,
// });

const store = configureStore({
  reducer: {
    user: userReducer,
    app: appReducer,
    // User App module reducers
    employees: employeeReducer,
    contracts: contractReducer,
    documents: documentReducer,
    rbac: rbacReducer,
    organization: organizationReducer,
    audit: auditReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
