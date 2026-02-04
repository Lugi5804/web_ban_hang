import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
        if (typeof window !== 'undefined') {
            console.warn('Supabase URL or Anon Key is missing. Check your .env.local file.');
        }

        // Return a dummy object to prevent immediate crashes
        return {
            auth: {
                getUser: async () => ({ data: { user: null }, error: null }),
                signInWithPassword: async () => ({ error: new Error('Supabase not configured') }),
                signUp: async () => ({ error: new Error('Supabase not configured') }),
                signOut: async () => ({ error: null }),
                onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
            },
            from: () => ({
                select: () => ({
                    order: () => ({
                        limit: () => Promise.resolve({ data: [], error: null }),
                        then: (cb: any) => cb({ data: [], error: null }),
                    }),
                    then: (cb: any) => cb({ data: [], error: null }),
                }),
                insert: () => Promise.resolve({ error: new Error('Supabase not configured') }),
            }),
        } as any;
    }

    return createBrowserClient(url, key);
}

const supabase = createClient();

export const uploadFile = async (bucket: string, path: string, file: File) => {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
        upsert: true
    });
    if (error) {
        if (error.message.includes('bucket not found')) {
            throw new Error(`Bucket '${bucket}' không tồn tại. Vui lòng tạo bucket này trong Supabase dashboard (Storage) và đặt ở chế độ Public.`);
        }
        throw error;
    }
    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(data.path);
    return publicUrl;
};

export default supabase;
