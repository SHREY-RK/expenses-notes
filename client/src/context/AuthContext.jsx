import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState
} from "react";

import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "../config/supabase";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const queryClient = useQueryClient();
    const previousUserId = useRef(null);

    useEffect(() => {
        const getSession = async () => {
            const { data } = await supabase.auth.getSession();
            setUser(data.session?.user ?? null);
            setLoading(false);
        };

        getSession();

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (loading) return;

        const currentUserId = user?.id ?? null;
        const oldUserId = previousUserId.current;

        // Clear cache when logging out or switching accounts
        if (oldUserId && oldUserId !== currentUserId) {
            queryClient.clear();
        }

        previousUserId.current = currentUserId;

    }, [user?.id, loading, queryClient]);

    return (
        <AuthContext.Provider value={{ user, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}