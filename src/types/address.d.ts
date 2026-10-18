// src/types/address.d.ts
export interface Address {
  id: number | string;
  first_name?: string;
  last_name?: string;
  name?: string;
  company?: string;
  email?: string;
  phone?: string;
  address_1?: string;
  address_2?: string;
  street?: string;
  city?: string;
  state?: string;
  region?: string;
  region_id?: number | string;
  postcode?: string;
  country?: string;
  is_default?: boolean;
  isDefault?: boolean;
  address_type?: 'billing' | 'shipping' | 'both';
  lat?: number;
  long?: number;
  latitude?: number;
  longitude?: number;
  address?: string;
  notes?: string;
  label?: string;
  userId?: string | number;
  user_id?: string | number;
  created_at?: string;
  updated_at?: string;
}

export interface AddressFormData {
  first_name: string;
  last_name: string;
  company: string;
  email: string;
  phone: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  is_default: boolean;
  address_type: 'billing' | 'shipping' | 'both';
}

export interface AddressPayload {
  id?: string | number;
  label?: string;
  name?: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  address_1: string;
  address_2?: string;
  city: string;
  region: string;
  region_id?: number | string;
  state?: string;
  country: string;
  lat: number;
  long: number;
  is_default?: boolean;
}

export interface AddAddressResponse {
  id: string | number;
  message?: string;
  status?: boolean | string;
  data?: Address;
}

export interface AddressOperationResponse {
  status?: boolean | string;
  message?: string;
  data?: any;
}