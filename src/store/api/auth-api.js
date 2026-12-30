import { baseApi, API_TAGS } from './base-api';
import { API_ROUTES } from '../apiRoutes';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({ url: API_ROUTES.AUTH.LOGIN, method: 'POST', body: credentials }),
      transformResponse: (response) => response.data,
    }),
    forgotPassword: builder.mutation({
      query: ({ email }) => ({ url: API_ROUTES.AUTH.FORGOT_PASSWORD, method: 'POST', body: { email } }),
    }),
    verifyCode: builder.mutation({
      query: ({ email, code }) => ({ url: API_ROUTES.AUTH.VERIFY_CODE, method: 'POST', body: { email, code } }),
      transformResponse: (response) => response.data,
    }),
    resetPassword: builder.mutation({
      query: ({ resetToken, password }) => ({ url: API_ROUTES.AUTH.RESET_PASSWORD, method: 'POST', body: { resetToken, password } }),
    }),
    getProfile: builder.query({
      query: () => ({ url: API_ROUTES.AUTH.PROFILE }),
      transformResponse: (response) => response.data,
      providesTags: [API_TAGS.PROFILE],
    }),
    updateProfile: builder.mutation({
      query: ({ name, phone }) => ({ url: API_ROUTES.AUTH.PROFILE, method: 'PATCH', body: { name, phone } }),
      transformResponse: (response) => response.data,
      invalidatesTags: (result, error) => (error ? [] : [API_TAGS.PROFILE]),
    }),
    uploadProfilePhoto: builder.mutation({
      query: (photo) => {
        const body = new FormData();
        body.append('photo', photo);
        return { url: API_ROUTES.AUTH.PROFILE_PHOTO, method: 'POST', body };
      },
      transformResponse: (response) => response.data,
      invalidatesTags: (result, error) => (error ? [] : [API_TAGS.PROFILE]),
    }),
    removeProfilePhoto: builder.mutation({
      query: () => ({ url: API_ROUTES.AUTH.PROFILE_PHOTO, method: 'DELETE' }),
      transformResponse: (response) => response.data,
      invalidatesTags: (result, error) => (error ? [] : [API_TAGS.PROFILE]),
    }),
    changePassword: builder.mutation({
      query: ({ currentPassword, newPassword }) => ({ url: API_ROUTES.AUTH.CHANGE_PASSWORD, method: 'POST', body: { currentPassword, newPassword } }),
    }),
  }),
});

export const {
  useLoginMutation,
  useForgotPasswordMutation,
  useVerifyCodeMutation,
  useResetPasswordMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useUploadProfilePhotoMutation,
  useRemoveProfilePhotoMutation,
  useChangePasswordMutation,
} = authApi;
