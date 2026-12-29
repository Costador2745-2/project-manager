const {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
} = require("../services/userService");

const {
    parseId,
    isText,
    isEmail,
    isPassword
} = require("../utils/validation");

const INVALID_ID = "O id tem de ser um número inteiro maior que 0.";
const NOT_FOUND = "Utilizador não encontrado.";
const DUPLICATED = "O email ou username já está registado.";

// Devolve a mensagem do primeiro erro encontrado, ou null se estiver tudo válido.
function getUserError({ name, email, username })
{
    if (!isText(name, 100))
    {
        return "O nome é obrigatório e não pode ter mais de 100 caracteres.";
    }

    if (!isEmail(email))
    {
        return "O email é inválido.";
    }

    if (!isText(username, 50))
    {
        return "O username é obrigatório e não pode ter mais de 50 caracteres.";
    }

    return null;
}

// Fica só com os campos permitidos. Se o cliente enviar "role", é ignorado.
function cleanUserData({ name, email, username })
{
    return {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        username: username.trim()
    };
}

// POST /users
async function createUserController(req, res)
{
    const userData = req.body || {};
    const userError = getUserError(userData);

    if (userError)
    {
        return res.status(400).json({ error: userError });
    }

    // Validar a password antes de criar o utilizador.
    if (!isPassword(userData.password))
    {
        return res.status(400).json({
            error: "A password deve ter entre 8 e 72 caracteres."
        });
    }

    try
    {
        // Enviar os dados ao Service, incluindo a password.
        const user = await createUser({
            ...cleanUserData(userData),
            password: userData.password
        });

        return res.status(201).json(user);
    }
    catch (error)
    {
        if (error.code === "P2002")
        {
            return res.status(409).json({ error: DUPLICATED });
        }

        throw error;
    }
}

// GET /users
async function getUsersController(req, res)
{
    const users = await getUsers();
    return res.status(200).json(users);
}

// GET /users/:id
async function getUserByIdController(req, res)
{
    const id = parseId(req.params.id);

    if (!id)
    {
        return res.status(400).json({ error: INVALID_ID });
    }

    const user = await getUserById(id);

    if (!user)
    {
        return res.status(404).json({ error: NOT_FOUND });
    }

    return res.status(200).json(user);
}

// PUT /users/:id
async function updateUserController(req, res)
{
    const id = parseId(req.params.id);

    if (!id)
    {
        return res.status(400).json({ error: INVALID_ID });
    }

    const currentUser = await getUserById(id);

    if (!currentUser)
    {
        return res.status(404).json({ error: NOT_FOUND });
    }

    // Os campos que não forem enviados mantêm o valor atual.
    const userData = {
        name: currentUser.name,
        email: currentUser.email,
        username: currentUser.username,
        ...(req.body || {})
    };

    const userError = getUserError(userData);

    if (userError)
    {
        return res.status(400).json({ error: userError });
    }

    try
    {
        const updatedUser = await updateUser(id, cleanUserData(userData));
        return res.status(200).json(updatedUser);
    }
    catch (error)
    {
        if (error.code === "P2002")
        {
            return res.status(409).json({ error: DUPLICATED });
        }

        if (error.code === "P2025")
        {
            return res.status(404).json({ error: NOT_FOUND });
        }

        throw error;
    }
}

// DELETE /users/:id
async function deleteUserController(req, res)
{
    const id = parseId(req.params.id);

    if (!id)
    {
        return res.status(400).json({ error: INVALID_ID });
    }

    try
    {
        const deletedUser = await deleteUser(id);
        return res.status(200).json(deletedUser);
    }
    catch (error)
    {
        if (error.code === "P2025")
        {
            return res.status(404).json({ error: NOT_FOUND });
        }

        throw error;
    }
}

module.exports = {
    createUserController,
    getUsersController,
    getUserByIdController,
    updateUserController,
    deleteUserController
};
