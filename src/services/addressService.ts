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
  data?: any;
}

export async function addAddressService(address: AddressPayload, token: string): Promise<AddAddressResponse> {
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  const addressLine = address.address_1 || (address as any).address || (address as any).street || '';
  
  const payload: Record<string, any> = {
    label: address.label || 'Home',
    name: address.name || `${address.first_name || ''} ${address.last_name || ''}`.trim() || address.label || 'Home',
    first_name: address.first_name,
    last_name: address.last_name,
    address_1: addressLine,
    address: addressLine,
    street: addressLine,
    city: address.city || '',
    country: address.country || 'EG',
    lat: typeof address.lat === 'number' ? address.lat : parseFloat(address.lat as any) || 0,
    long: typeof address.long === 'number' ? address.long : parseFloat(address.long as any) || 0,
    phone: address.phone,
    is_default: address.is_default !== undefined ? Boolean(address.is_default) : true,
  };

  if (address.address_2) payload.address_2 = address.address_2;
  if (address.region_id !== undefined && address.region_id !== null && address.region_id !== '') {
    payload.region_id = Number(address.region_id);
  }
  if (address.region) payload.region = address.region;
  if (address.state) payload.state = address.state;
  if (address.email) payload.email = address.email;

  const response = await fetch(`${API_BASE}/create/address`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to add address');
  }
  return response.json();
}

export async function fetchUserAddresses(token: string) {
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  const response = await fetch(`${API_BASE}/user/addresses`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch addresses');
  }
  // Return only the array of addresses
  return Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : (data.addresses || []));
}

export async function getSingleAddressService(addressId: string | number, token: string) {
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  const response = await fetch(`${API_BASE}/user/address/id/${addressId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch address');
  }
  return data.data || data;
}

export async function updateAddressService(address: Partial<AddressPayload> & { id: string | number }, token: string) {
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  const { id, ...data } = address;

  const payload: Record<string, any> = { ...data };
  if (payload.region_id !== undefined && payload.region_id !== null && payload.region_id !== '') {
    payload.region_id = Number(payload.region_id);
  }
  if (!payload.name && (payload.first_name || payload.last_name)) {
    payload.name = `${payload.first_name || ''} ${payload.last_name || ''}`.trim();
  }
  if (payload.region && !payload.state) {
    payload.state = payload.region;
  }
  if (payload.state && !payload.region) {
    payload.region = payload.state;
  }
  if (payload.address_1 && !payload.address) {
    payload.address = payload.address_1;
  }
  if (payload.address && !payload.address_1) {
    payload.address_1 = payload.address;
  }

  const response = await fetch(`${API_BASE}/user/address/update/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to update address');
  }
  return response.json();
}

export async function setDefaultAddressService(addressId: string | number, token: string) {
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  const response = await fetch(`${API_BASE}/user/address/set/default/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ id: Number(addressId) || addressId }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to set default address');
  }
  return response.json();
}

export async function deleteAddressService(addressId: string | number, token: string) {
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  const response = await fetch(`${API_BASE}/user/address/delete/${addressId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ id: Number(addressId) || addressId }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to delete address');
  }
  return response.json();
}


