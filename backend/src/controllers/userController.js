const {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
} = require("../services/userService");

async function createUserController(req, res) 
{
    const userData = req.body;

    // Validar o nome
    if (typeof userData.name !== "string" || userData.name.trim() === "") 
    {
        return res.status(400).json({
            error: "O nome é obrigatório."
        });
    }

    // Validar o email
    if (typeof userData.email !== "string" || !userData.email.includes("@")) 
    {
        return res.status(400).json({
            error: "O email é inválido."
        });
    }

    // Validar o username
    if (typeof userData.username !== "string" || userData.username.trim() === "") 
    {
        return res.status(400).json({
            error: "O username é obrigatório."
        });
    }

    try 
    {
    const user = await createUser(userData);

    return res.status(201).json(user);

    } catch (error) {

    if (error.code === "P2002") 
    {
        return res.status(409).json({
            error: "O email ou username já está registado."
        });
    }

    console.error(error);

    return res.status(500).json(
    {
        error: "Erro interno do servidor."
    });
}
}

async function getUsersController(req, res)
{
    const users = await getUsers();
    return res.status(200).json(users);
}

async function getUserByIdController(req, res) 
{
    const urlID = Number(req.params.id);

    if (!Number.isInteger(urlID) || urlID <= 0) 
    {
        return res.status(400).json(
        {
            error: "Id inserido inválido, digite um número maior que 0."
        });
    }

    const user = await getUserById(urlID);

    if (!user) 
    {
        return res.status(404).json(
        {
            error: "Usuário não encontrado."
        });
    }

    return res.status(200).json(user);
}

async function updateUserController(req, res) {
    const urlID = Number(req.params.id);
    const userData = req.body;

    if (!Number.isInteger(urlID) || urlID <= 0) {
        return res.status(400).json({
            error: "ID inserido inválido."
        });
    }

    try {
        const updatedUser = await updateUser(urlID, userData);

        return res.status(200).json(updatedUser);

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Utilizador não encontrado."
            });
        }

        console.error(error);

        return res.status(500).json({
            error: "Erro interno do servidor."
        });
    }
}

async function deleteUserController(req, res)
{
    const urlID = Number(req.params.id);

    if (!Number.isInteger(urlID) || urlID <= 0) 
    {
        return res.status(400).json(
        {
            error: "ID inserido inválido."
        });
    }
    try 
    {
        const deletedUser = await deleteUser(urlID);
        return res.status(200).json(deletedUser);
    } catch (error) {
            if (error.code === "P2025") 
            {
                return res.status(404).json(
                {
                    error: "Utilizador não encontrado."
                });
            }

        console.error(error);
        return res.status(500).json(
        {
            error: "Erro interno do servidor."
        });
    }
}

module.exports = {
    createUserController,
    getUsersController,
    getUserByIdController,
    updateUserController,
    deleteUserController
};