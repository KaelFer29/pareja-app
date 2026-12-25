type SupabaseResponse = { data: unknown; error: Error | null };

type SuccessData<Response extends SupabaseResponse> = Extract<Response, { error: null }>['data'];

export async function unwrap<Response extends SupabaseResponse>(request: PromiseLike<Response>) {
  const { data, error } = await request;
  if (error) throw error;
  return data as SuccessData<Response>;
}
