import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name:'auth',
    initialState:{
        token:null,
        user:null,
        loading:true
    },
    reducers:{
        login: (state, action) => {
            state.token = null; // Session credentials stay in the HttpOnly cookie.
            state.user = action.payload.user;
        },
        logout: (state) => {
            state.token = null;
            state.user = null;
            localStorage.removeItem("token");
            sessionStorage.removeItem("sessionToken");
        },
        setLoading: (state, action) => {
             state.loading = action.payload;
        }
    }
})
export const {login, logout, setLoading}=authSlice.actions
export default authSlice.reducer
