

const getAllCategories = async (req, res) => {
    try {
        const { data, error } = await req.supabase
            .from("categories")
            .select("id, name, icon, user_id")
            .or(`user_id.is.null,user_id.eq.${req.user.id}`)
            .order("name");

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get categories error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



const createCategory = async (req, res) => {
    try {
        const { name, icon } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        const { data, error } = await req.supabase
            .from("categories")
            .insert({
                name: name.trim(),
                icon: icon || "📦",
                user_id: req.user.id
            })
            .select()
            .single();

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(201).json({
            success: true,
            message: "Category created successfully",
            data
        });

    } catch (error) {
        console.error("Create category error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


module.exports = {
    getAllCategories,
    createCategory
};
