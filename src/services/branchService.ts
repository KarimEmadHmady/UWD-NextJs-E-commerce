// src/services/branchService.ts

export interface Area {
  id: number;
  name: string;
  slug: string;
  description?: string;
  lat?: number | string | null;
  long?: number | string | null;
}

export interface Branch {
  id: number;
  title: string;
  lat?: string;
  long?: string;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');

/**
 * Fetch all available areas / regions
 */
export async function getAreas(): Promise<Area[]> {
  try {
    const res = await fetch(`${API_BASE}/areas`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      console.error('Failed to fetch areas:', res.status);
      return [];
    }

    const data = await res.json();
    return data.data || [];
  } catch (err) {
    console.error('Error fetching areas:', err);
    return [];
  }
}

/**
 * Fetch branches by area ID
 */
export async function getBranchesByArea(areaId: number | string): Promise<Branch[]> {
  if (!areaId) return [];
  try {
    const res = await fetch(`${API_BASE}/areas/${areaId}/branches/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      console.error(`Failed to fetch branches for area ${areaId}:`, res.status);
      return [];
    }

    const data = await res.json();
    return data.data || [];
  } catch (err) {
    console.error(`Error fetching branches for area ${areaId}:`, err);
    return [];
  }
}
