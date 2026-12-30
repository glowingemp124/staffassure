import dayjs from 'dayjs';

import { uuidv4 } from 'src/utils/uuidv4';

import { ALERT_POOL, ALERT_STATUS } from 'src/constants/workforce';

import { getToday, createSchedule } from './mock-schedule';

export const getActiveAlerts = (facility, schedule = createSchedule(facility)) =>
  facility.alerts.filter(({ slotId, isClosed }) => {
    const slot = !isClosed && schedule.getSlot(slotId);
    return slot && !slot.staffId && slot.date >= getToday();
  });

/** Notifies the backup pool first, then everyone else who qualifies. Returns how many people were notified. */
export const notifyStaff = (facility, slotId, { isGeneral = false } = {}) => {
  const schedule = createSchedule(facility);
  const slot = schedule.getSlot(slotId);
  const notifiedIds = facility.alerts.filter((alert) => alert.slotId === slotId && !alert.isClosed).map(({ staffId }) => staffId);
  const people = facility.staff.filter((person) => !notifiedIds.includes(person._id) && !schedule.getBlockReason(person, slot));

  const backups = people.filter(({ inBackupPool }) => inBackupPool);
  const usesBackups = !isGeneral && backups.length > 0;
  const recipients = usesBackups ? backups : people;

  const createAlert = (staffId, status) => ({
    _id: uuidv4(),
    slotId,
    staffId,
    status,
    pool: usesBackups ? ALERT_POOL.BACKUP : ALERT_POOL.GENERAL,
    isClosed: false,
    createdAt: dayjs().toISOString(),
  });

  facility.alerts.push(...recipients.map(({ _id }) => createAlert(_id, ALERT_STATUS.NOTIFIED)));
  if (!recipients.length && !notifiedIds.length) facility.alerts.push(createAlert(null, ALERT_STATUS.NO_MATCH));
  return recipients.length;
};

export const closeAlerts = (facility, slotId) => {
  facility.alerts.filter((alert) => alert.slotId === slotId).forEach((alert) => Object.assign(alert, { isClosed: true }));
};
