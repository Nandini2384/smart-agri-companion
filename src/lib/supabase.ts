import { supabase } from "@/integrations/supabase/client";

export interface UserRole {
  role: 'admin' | 'farmer';
}

export async function getUserRole(userId: string): Promise<'admin' | 'farmer' | null> {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .single();

  if (error || !data) return null;
  return data.role;
}

export async function createUserProfile(userId: string, fullName: string, role: 'admin' | 'farmer' = 'farmer') {
  // Create profile
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      user_id: userId,
      full_name: fullName,
    });

  if (profileError) throw profileError;

  // Assign role
  const { error: roleError } = await supabase
    .from('user_roles')
    .insert({
      user_id: userId,
      role: role,
    });

  if (roleError) throw roleError;
}
