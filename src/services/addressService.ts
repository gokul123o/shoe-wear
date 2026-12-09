import { getSupabaseClient, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { AddressRow } from '../types/database';

export async function fetchUserAddresses(userId: string): Promise<AddressRow[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as AddressRow[];
}

export async function saveUserAddress(
  userId: string,
  payload: {
    full_name: string;
    phone: string;
    building_name?: string;
    address_line: string;
    city: string;
    state: string;
    postal_code: string;
    delivery_instructions?: string;
    is_default?: boolean;
  }
): Promise<AddressRow> {
  const client = getSupabaseClient();
  if (payload.is_default) {
    await client
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId);
  }
  const { data, error } = await client
    .from('addresses')
    .insert({ ...payload, user_id: userId })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as AddressRow;
}

export async function deleteUserAddress(addressId: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('addresses').delete().eq('id', addressId);
  if (error) throw new Error(error.message);
}
