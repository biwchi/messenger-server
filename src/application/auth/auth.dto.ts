import type { CountryCode } from 'libphonenumber-js/min';

export interface SendCodeDto {
  phone: string;
  countryCode: string;
}

export interface VerifyCodeDto {
  phone: string;
  countryCode: string;
  code: number;
}

export interface GetMeDto {
  id: number
  username: string | null
  firstName: string | null
  lastName: string | null
}