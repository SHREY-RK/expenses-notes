
const { createClient } = require("@supabase/supabase-js");

const authMiddleware = async (req, res, next) => {
    try {
        // Get token from request header
        const authHeader = req.headers.authorization;

        console.log("Authorization header:", authHeader ? "Received" : "Missing");

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is required"
            });
        }

        const token = authHeader.split(" ")[1];
        console.log("Bearer format valid:", authHeader.startsWith("Bearer "));
console.log("Token received:", !!token);
console.log("Token length:", token?.length);

        // Create a Supabase client using the user's JWT
        const supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_PUBLISHABLE_KEY,
            {
                global: {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                },
                auth: {
                    persistSession: false,
                    autoRefreshToken: false,
                    detectSessionInUrl: false
                }
            }
        );

        // Verify the user's token
        const { data, error } = await supabase.auth.getUser(token);

        if (error) {
    console.error("Supabase Auth Error:", error);
}

console.log("Authenticated user:", data?.user?.id || "Not found");

        if (error || !data?.user) {
    return res.status(401).json({
        success: false,
        message: error?.message || "User not found"
    });
}

        // Attach authenticated user and Supabase client
        req.user = data.user;
        req.supabase = supabase;

        next();

    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Authentication failed"
        });
    }
};

module.exports = authMiddleware;
