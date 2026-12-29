function createApiClient(baseUrl = process.env.API_BASE_URL || "http://localhost:3000")
{
    let token = null;
    const normalizedBaseUrl = baseUrl.replace(/\/$/, "");

    async function request(method, path, body)
    {
        const headers = { Accept: "application/json" };
        if (body !== undefined) headers["Content-Type"] = "application/json";
        if (token) headers.Authorization = `Bearer ${token}`;

        let response;
        try
        {
            response = await fetch(`${normalizedBaseUrl}${path}`, {
                method,
                headers,
                body: body === undefined ? undefined : JSON.stringify(body)
            });
        }
        catch
        {
            throw new Error("Não foi possível contactar a API. Confirma se o backend está em execução.");
        }

        const payload = await response.json().catch(() => ({}));
        if (!response.ok)
        {
            const error = new Error(payload.error || `A API respondeu com HTTP ${response.status}.`);
            error.status = response.status;
            throw error;
        }
        return payload;
    }

    return {
        setToken(value) { token = value; },
        async login(email, password)
        {
            const result = await request("POST", "/auth/login", { email, password });
            token = result.token;
            return result.user;
        },
        getProjects() { return request("GET", "/projects"); },
        getTeams() { return request("GET", "/teams"); },
        getTasks(projectId) { return request("GET", `/projects/${projectId}/tasks`); },
        createTask(projectId, task)
        {
            return request("POST", `/projects/${projectId}/tasks`, task);
        },
        updateTask(projectId, taskId, patch)
        {
            return request("PUT", `/projects/${projectId}/tasks/${taskId}`, patch);
        }
    };
}

module.exports = { createApiClient };
