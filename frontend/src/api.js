const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Faz o pedido à API. Se a resposta não for de sucesso, lança um erro
// com a mensagem do servidor.
async function request(method, path, body) {
  let response;

  try {
    response = await fetch(API_URL + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  } catch {
    throw new Error("Não foi possível contactar o servidor.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error);
  }

  return data;
}

export const getProjects = () => request("GET", "/projects");
export const createProject = (name) => request("POST", "/projects", { name });
export const updateProject = (id, name) => request("PUT", `/projects/${id}`, { name });
export const deleteProject = (id) => request("DELETE", `/projects/${id}`);
