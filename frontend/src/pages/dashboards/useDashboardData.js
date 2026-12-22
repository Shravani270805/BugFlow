import { useState, useEffect, useCallback } from "react";
import api from "../../api/axios";

export default function useDashboardData(isAdmin = false) {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refresh = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const requests = [
                api.get("/analytics"),
                api.get("/bugs"),
                api.get("/projects")
            ];

            if (isAdmin) {
                requests.push(api.get("/users"));
            }

            const responses = await Promise.all(requests);

            setData({
                analytics: responses[0].data,
                bugs: responses[1].data.bugs || [],
                projects: responses[2].data.projects || [],
                users: isAdmin
                    ? responses[3].data.users || []
                    : []
            });

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data"
            );

        } finally {
            setLoading(false);
        }

    }, [isAdmin]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return {
        data,
        loading,
        error,
        refresh
    };
}

export function getId(value) {
    return String(value?._id || value?.id || value || "");
}