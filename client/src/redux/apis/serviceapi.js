import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react"

export const serviceapi = createApi({
    reducerPath: "serviceapi",
    baseQuery: fetchBaseQuery({
        baseUrl: `${import.meta.env.VITE_BACKEND_URL}/service`, credentials: "include"
        // "http://localhost:5000" 
    }),
    tagTypes: ["service"],
    endpoints: (builder) => {
        return {
            getService: builder.query({
                query: () => {
                    return {
                        url: "/getServices",
                        method: "GET"
                    }
                },
                providesTags: ["service"]
            }),
            addUser: builder.mutation({
                query: userData => {
                    return {
                        url: "/",
                        method: "POST",
                        body: userData
                    }
                },
                invalidatesTags: ["service"]
            }),



        }
    }
})

export const { useGetServiceQuery, useAddUserMutation, } = serviceapi
