const MAX_ID = 2147483647;

// Aceita apenas IDs decimais positivos (por exemplo, rejeita "1e0" e "-1").
function parseId(value)
{
    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value))
    {
        return null;
    }

    const id = Number(value);
    return Number.isSafeInteger(id) && id <= MAX_ID ? id : null;
}

function isText(value, maxLength)
{
    return typeof value === "string" && value.trim() !== "" && value.trim().length <= maxLength;
}

function isOptionalText(value, maxLength)
{
    return value === undefined || value === null || (typeof value === "string" && value.trim().length <= maxLength);
}

function isEmail(value)
{
    return isText(value, 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isPassword(value)
{
    return typeof value === "string" && value.length >= 8 && Buffer.byteLength(value) <= 72;
}

function isOneOf(value, values)
{
    return values.includes(value);
}

function parseOptionalDate(value)
{
    if (value === undefined) return { valid: true, value: undefined };
    if (value === null || value === "") return { valid: true, value: null };
    if (typeof value !== "string") return { valid: false, value: null };

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return { valid: false, value: null };
    return { valid: true, value: date };
}

module.exports = {
    parseId,
    isText,
    isOptionalText,
    isEmail,
    isPassword,
    isOneOf,
    parseOptionalDate
};
