import { baseApi, API_TAGS } from './base-api';
import { API_ROUTES } from '../apiRoutes';
import { toData, toListParams, toListResponse } from './list-utils';

const ROUTES = API_ROUTES.SUPER_ADMIN;

const ALL_TAGS = [API_TAGS.FACILITY, API_TAGS.INVITATION, API_TAGS.OPERATIONS, API_TAGS.ACTIVITY];

export const superAdminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboard: builder.query({
      query: ({ date, period }) => ({ url: ROUTES.DASHBOARD, params: { date, period } }),
      transformResponse: toData,
      providesTags: ALL_TAGS,
    }),
    getFacilities: builder.query({
      query: (filters) => ({ url: ROUTES.FACILITIES, params: toListParams(filters) }),
      transformResponse: toListResponse,
      providesTags: [API_TAGS.FACILITY],
    }),
    getFacilityStats: builder.query({
      query: () => ({ url: ROUTES.FACILITY_STATS }),
      transformResponse: toData,
      providesTags: [API_TAGS.FACILITY, API_TAGS.INVITATION],
    }),
    getFacility: builder.query({
      query: (id) => ({ url: ROUTES.FACILITY_BY_ID(id) }),
      transformResponse: toData,
      providesTags: [API_TAGS.FACILITY, API_TAGS.INVITATION],
    }),
    createFacility: builder.mutation({
      query: (facility) => ({ url: ROUTES.FACILITIES, method: 'POST', body: facility }),
      transformResponse: toData,
      invalidatesTags: (result, error) => (error ? [] : ALL_TAGS),
    }),
    updateFacility: builder.mutation({
      query: ({ id, ...facility }) => ({ url: ROUTES.FACILITY_BY_ID(id), method: 'PUT', body: facility }),
      transformResponse: toData,
      invalidatesTags: (result, error) => (error ? [] : ALL_TAGS),
    }),
    updateFacilityStatus: builder.mutation({
      query: ({ id, isActive }) => ({ url: ROUTES.FACILITY_STATUS(id), method: 'PATCH', body: { isActive } }),
      transformResponse: toData,
      invalidatesTags: (result, error) => (error ? [] : ALL_TAGS),
    }),
    searchPlaces: builder.query({
      query: (keyword) => ({ url: ROUTES.PLACES, params: { keyword } }),
      transformResponse: toData,
    }),
    peekFacility: builder.mutation({
      query: (id) => ({ url: ROUTES.FACILITY_PEEK(id), method: 'POST' }),
      transformResponse: toData,
    }),
    getInvitations: builder.query({
      query: (filters) => ({ url: ROUTES.INVITATIONS, params: toListParams(filters) }),
      transformResponse: toListResponse,
      providesTags: [API_TAGS.INVITATION],
    }),
    resendInvitation: builder.mutation({
      query: (id) => ({ url: ROUTES.INVITATION_RESEND(id), method: 'POST' }),
      transformResponse: toData,
      invalidatesTags: (result, error) => (error ? [] : [API_TAGS.INVITATION, API_TAGS.ACTIVITY]),
    }),
    getOperations: builder.query({
      query: ({ date }) => ({ url: ROUTES.OPERATIONS, params: { date } }),
      transformResponse: toData,
      providesTags: [API_TAGS.OPERATIONS],
    }),
    getFacilityOperations: builder.query({
      query: ({ id, date }) => ({ url: ROUTES.OPERATIONS_BY_FACILITY(id), params: { date } }),
      transformResponse: toData,
      providesTags: [API_TAGS.OPERATIONS],
    }),
    getActivity: builder.query({
      query: (filters) => ({ url: ROUTES.ACTIVITY, params: toListParams(filters) }),
      transformResponse: toListResponse,
      providesTags: [API_TAGS.ACTIVITY],
    }),
  }),
});

export const {
  useGetDashboardQuery,
  useGetFacilitiesQuery,
  useGetFacilityStatsQuery,
  useGetFacilityQuery,
  useCreateFacilityMutation,
  useUpdateFacilityMutation,
  useUpdateFacilityStatusMutation,
  useSearchPlacesQuery,
  usePeekFacilityMutation,
  useGetInvitationsQuery,
  useResendInvitationMutation,
  useGetOperationsQuery,
  useGetFacilityOperationsQuery,
  useGetActivityQuery,
} = superAdminApi;
