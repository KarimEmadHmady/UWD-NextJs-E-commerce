import { useEffect, useState, useCallback } from 'react';
import { fetchUserAddresses } from '@/services/addressService';

function normalizeAddresses(addresses: any[]): any[] {
  if (!Array.isArray(addresses)) return [];
  return addresses.map(addr => {
    let item = addr;
    const keys = Object.keys(addr || {});
    // إذا كان فيه مفتاح رقمي (مثل "0")، استخدمه
    if (keys.length === 2 && keys.includes("0")) {
      item = { ...addr["0"], id: addr.id || addr["0"].id };
    }
    const firstName = item.first_name || '';
    const lastName = item.last_name || '';
    const fullName = item.name || `${firstName} ${lastName}`.trim();
    const addressLine = item.address || item.address_1 || item.street || '';
    const isDefault = Boolean(item.is_default ?? item.isDefault);

    return {
      ...item,
      id: String(item.id),
      name: fullName || item.label || 'Address',
      first_name: firstName,
      last_name: lastName,
      address: addressLine,
      address_1: addressLine,
      street: addressLine,
      city: item.city || '',
      region: item.region || item.state || '',
      state: item.state || item.region || '',
      region_id: item.region_id || '',
      is_default: isDefault,
      isDefault: isDefault,
      lat: typeof item.lat === 'number' ? item.lat : parseFloat(item.lat) || 0,
      long: typeof item.long === 'number' ? item.long : parseFloat(item.long) || 0,
      latitude: typeof item.latitude === 'number' ? item.latitude : (typeof item.lat === 'number' ? item.lat : parseFloat(item.lat) || 0),
      longitude: typeof item.longitude === 'number' ? item.longitude : (typeof item.long === 'number' ? item.long : parseFloat(item.long) || 0),
    };
  });
}

export function useUserAddresses(tokenProp?: string | null) {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAddresses = useCallback(() => {
    const activeToken = tokenProp || (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
    if (!activeToken) return;

    setLoading(true);
    setError(null);
    fetchUserAddresses(activeToken)
      .then(data => {
        const list = Array.isArray(data) ? data : (data?.data || data?.addresses || []);
        const normalized = normalizeAddresses(Array.isArray(list) ? list : []);
        setAddresses(normalized);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to fetch addresses');
        setLoading(false);
      });
  }, [tokenProp]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  return { addresses, loading, error, refetch: fetchAddresses };
}