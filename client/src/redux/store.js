import { configureStore } from "@reduxjs/toolkit"
import { serviceapi } from "./apis/serviceapi"



const reduxStore = configureStore({
    reducer: {
        [serviceapi.reducerPath]: serviceapi.reducer,

    },
    middleware: def => [...def(), serviceapi.middleware,]
})

export default reduxStore