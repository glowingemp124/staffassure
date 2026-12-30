import { baseApi, API_TAGS } from './base-api';
import { API_ROUTES } from '../apiRoutes';
import { toData, toListParams, toListResponse } from './list-utils';

const ROUTES = API_ROUTES.FACILITY_ADMIN;

/** Schedule, requests, hours and activity all affect each other, so they refresh together. */
const TAGS = [API_TAGS.WORKFORCE];

const invalidatesTags = (result, error) => (error ? [] : TAGS);

export const facilityAdminApi = baseApi.injectEndpoints({
  endpoints: (builder) => {
    const list = (url) => builder.query({ query: (filters) => ({ url, params: toListParams(filters) }), transformResponse: toListResponse, providesTags: TAGS });
    const read = (query) => builder.query({ query, transformResponse: toData, providesTags: TAGS });
    const write = (query) => builder.mutation({ query, transformResponse: toData, invalidatesTags });

    return {
      getFacilityDashboard: read(({ date, period }) => ({ url: ROUTES.DASHBOARD, params: { date, period } })),
      getSchedule: read(({ date }) => ({ url: ROUTES.SCHEDULE, params: { date } })),
      publishSchedule: write(() => ({ url: ROUTES.SCHEDULE_PUBLISH, method: 'POST' })),
      getShiftCover: read((id) => ({ url: ROUTES.SHIFT_COVER(id) })),
      assignShift: write(({ id, staffId, reason }) => ({ url: ROUTES.SHIFT_ASSIGNMENT(id), method: 'PUT', body: { staffId, reason } })),
      removeAssignment: write((id) => ({ url: ROUTES.SHIFT_ASSIGNMENT(id), method: 'DELETE' })),
      recordCallOut: write(({ id, reason }) => ({ url: ROUTES.SHIFT_CALL_OUT(id), method: 'POST', body: { reason } })),
      getRequests: list(ROUTES.REQUESTS),
      decideRequest: write(({ id, isApproved, note }) => ({ url: ROUTES.REQUEST_DECISION(id), method: 'POST', body: { isApproved, note } })),
      finalizeOvertime: write((id) => ({ url: ROUTES.REQUEST_FINALIZE(id), method: 'POST' })),
      getUnits: read(() => ({ url: ROUTES.UNITS })),
      getStaffList: list(ROUTES.STAFF),
      getStaffMember: read((id) => ({ url: ROUTES.STAFF_BY_ID(id) })),
      createStaffMember: write((body) => ({ url: ROUTES.STAFF, method: 'POST', body })),
      updateStaffMember: write(({ id, ...body }) => ({ url: ROUTES.STAFF_BY_ID(id), method: 'PUT', body })),
      getTimesheets: list(ROUTES.TIMESHEETS),
      getApprovedTimesheets: read(() => ({ url: ROUTES.TIMESHEETS_APPROVED })),
      approveTimesheet: write(({ id, ...body }) => ({ url: ROUTES.TIMESHEET_APPROVAL(id), method: 'POST', body })),
      getFacilityActivity: list(ROUTES.ACTIVITY),
      copyPeriod: write(() => ({ url: ROUTES.SCHEDULE_COPY, method: 'POST' })),
      getTaskCounts: read(() => ({ url: ROUTES.TASK_COUNTS })),
      getCoverage: list(ROUTES.COVERAGE),
      getDailyCoverage: read((date) => ({ url: ROUTES.COVERAGE_DAILY, params: { date } })),
      getAlerts: read(() => ({ url: ROUTES.ALERTS })),
      notifyMoreStaff: write((id) => ({ url: ROUTES.SHIFT_NOTIFY(id), method: 'POST' })),
      replyToAlert: write(({ id, isVolunteering }) => ({ url: ROUTES.ALERT_REPLY(id), method: 'POST', body: { isVolunteering } })),
      getStaffOptions: read(() => ({ url: ROUTES.STAFF_OPTIONS })),
      getOnboarding: list(ROUTES.STAFF_ONBOARDING),
      resendStaffInvitation: write((id) => ({ url: ROUTES.STAFF_INVITATION_RESEND(id), method: 'POST' })),
      acceptStaffInvitation: write(({ id, phone }) => ({ url: ROUTES.STAFF_INVITATION_ACCEPT(id), method: 'POST', body: { phone } })),
      updateBackupPool: write(({ id, inBackupPool }) => ({ url: ROUTES.STAFF_BACKUP(id), method: 'PUT', body: { inBackupPool } })),
      getCredentials: read(() => ({ url: ROUTES.STAFF_CREDENTIALS })),
      updateCredential: write(({ id, credentialExpiry }) => ({ url: ROUTES.STAFF_CREDENTIAL(id), method: 'PUT', body: { credentialExpiry } })),
      getAvailability: read((id) => ({ url: ROUTES.STAFF_AVAILABILITY(id) })),
      updateAvailability: write(({ id, ...body }) => ({ url: ROUTES.STAFF_AVAILABILITY(id), method: 'PUT', body })),
      getEmployeeApp: read((id) => ({ url: ROUTES.STAFF_APP(id) })),
      requestTimeOff: write(({ id, ...body }) => ({ url: ROUTES.STAFF_TIME_OFF(id), method: 'POST', body })),
      logTime: write(({ id, ...body }) => ({ url: ROUTES.STAFF_TIME_RECORDS(id), method: 'POST', body })),
      getAttendance: read(({ week }) => ({ url: ROUTES.ATTENDANCE, params: { week } })),
      getFacilitySettings: read(() => ({ url: ROUTES.SETTINGS })),
      saveFloor: write(({ id, ...body }) => (id ? { url: ROUTES.SETTINGS_FLOOR(id), method: 'PUT', body } : { url: ROUTES.SETTINGS_FLOORS, method: 'POST', body })),
      deleteFloor: write((id) => ({ url: ROUTES.SETTINGS_FLOOR(id), method: 'DELETE' })),
      updateShiftHours: write((body) => ({ url: ROUTES.SETTINGS_SHIFTS, method: 'PUT', body })),
      updateTimeOffRules: write((body) => ({ url: ROUTES.SETTINGS_TIME_OFF, method: 'PUT', body })),
      updatePermissions: write((body) => ({ url: ROUTES.SETTINGS_PERMISSIONS, method: 'PUT', body })),
      inviteDirector: write((body) => ({ url: ROUTES.SETTINGS_DIRECTOR, method: 'POST', body })),
      resendDirectorInvitation: write(() => ({ url: ROUTES.SETTINGS_DIRECTOR_RESEND, method: 'POST' })),
    };
  },
});

export const {
  useGetFacilityDashboardQuery,
  useGetScheduleQuery,
  usePublishScheduleMutation,
  useGetShiftCoverQuery,
  useAssignShiftMutation,
  useRemoveAssignmentMutation,
  useRecordCallOutMutation,
  useGetRequestsQuery,
  useDecideRequestMutation,
  useFinalizeOvertimeMutation,
  useGetUnitsQuery,
  useGetStaffListQuery,
  useGetStaffMemberQuery,
  useCreateStaffMemberMutation,
  useUpdateStaffMemberMutation,
  useGetTimesheetsQuery,
  useLazyGetApprovedTimesheetsQuery,
  useApproveTimesheetMutation,
  useGetFacilityActivityQuery,
  useCopyPeriodMutation,
  useGetTaskCountsQuery,
  useGetCoverageQuery,
  useGetDailyCoverageQuery,
  useGetAlertsQuery,
  useNotifyMoreStaffMutation,
  useReplyToAlertMutation,
  useGetStaffOptionsQuery,
  useGetOnboardingQuery,
  useResendStaffInvitationMutation,
  useAcceptStaffInvitationMutation,
  useUpdateBackupPoolMutation,
  useGetCredentialsQuery,
  useUpdateCredentialMutation,
  useGetAvailabilityQuery,
  useUpdateAvailabilityMutation,
  useGetEmployeeAppQuery,
  useRequestTimeOffMutation,
  useLogTimeMutation,
  useGetAttendanceQuery,
  useGetFacilitySettingsQuery,
  useSaveFloorMutation,
  useDeleteFloorMutation,
  useUpdateShiftHoursMutation,
  useUpdateTimeOffRulesMutation,
  useUpdatePermissionsMutation,
  useInviteDirectorMutation,
  useResendDirectorInvitationMutation,
} = facilityAdminApi;
