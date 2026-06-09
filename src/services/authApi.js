import { baseApi } from "./baseApi";
import { setCredentials, clearCredentials } from "../features/auth/authSlice";

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      queryFn: async (credentials, { dispatch }, _extra, baseQuery) => {
        const formData = new FormData();
        formData.append("username", credentials.username);
        formData.append("password", credentials.password);
        const result = await baseQuery({
          url: "/api/v1/auth/login",
          method: "POST",
          body: formData,
        });
        if (result.data) {
          const token = result.data.access_token;
          localStorage.setItem("medai_token", token);
          dispatch(
            setCredentials({
              token,
              user: result.data.user || { username: credentials.username },
            }),
          );
        }
        return result;
      },
    }),
    register: builder.mutation({
      query: (data) => ({
        url: "/api/v1/auth/register",
        method: "POST",
        body: data,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),
    logout: builder.mutation({
      queryFn: async (_arg, { dispatch }) => {
        localStorage.removeItem("medai_token");
        dispatch(clearCredentials());
        return { data: null };
      },
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useLogoutMutation } =
  authApi;
