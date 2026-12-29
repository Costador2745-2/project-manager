const MAX_ID = 2147483647; // valor máximo do tipo Int no PostgreSQL

// Devolve o id como número, ou null se for inválido.
function parseId(value)
{
    const id = Number(value);

    if (!Number.isInteger(id) || id <= 0 || id > MAX_ID)
    {
        return null;
    }

    return id;
}

function isText(value, maxLength)
{
    return typeof value === "string" && value.trim() !== "" && value.trim().length <= maxLength;
}

function isEmail(value)
{
    return isText(value, 254) && /^[^\s@]+@[^\s@]+$/.test(value.trim());
}

module.exports = {
    parseId,
    isText,
    isEmail
};
