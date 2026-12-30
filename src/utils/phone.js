import { isValidPhoneNumber, formatPhoneNumberIntl } from 'react-phone-number-input';

export const isPhoneNumber = (value) => isValidPhoneNumber(value);

export const formatPhone = (value) => (value && formatPhoneNumberIntl(value)) || value;
