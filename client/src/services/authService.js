import { supabase } from "../config/supabase";

// Register new user
export const signUp = async (name, email, password) => {
    return await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                name
            }
        }
    });
};

// Login user
export const signIn = async (email, password) => {
    return await supabase.auth.signInWithPassword({
        email,
        password
    });
};

// Logout user
export const signOut = async () => {
    return await supabase.auth.signOut();
};