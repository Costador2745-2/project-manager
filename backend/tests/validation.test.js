const test = require("node:test");
const assert = require("node:assert/strict");
const {
    parseId,
    isText,
    isOptionalText,
    isEmail,
    isPassword,
    isOneOf,
    parseOptionalDate
} = require("../src/utils/validation");

test("parseId aceita apenas inteiros decimais positivos", () => {
    assert.equal(parseId("1"), 1);
    assert.equal(parseId("29"), 29);
    assert.equal(parseId("0"), null);
    assert.equal(parseId("-1"), null);
    assert.equal(parseId("1e0"), null);
    assert.equal(parseId("1.0"), null);
    assert.equal(parseId("abc"), null);
    assert.equal(parseId("2147483648"), null);
});

test("isText valida obrigatoriedade, espaços e limite", () => {
    assert.equal(isText(" Projeto ", 20), true);
    assert.equal(isText("   ", 20), false);
    assert.equal(isText("12345", 4), false);
    assert.equal(isText(123, 10), false);
});

test("isOptionalText aceita ausência e texto dentro do limite", () => {
    assert.equal(isOptionalText(undefined, 10), true);
    assert.equal(isOptionalText(null, 10), true);
    assert.equal(isOptionalText("Descrição", 20), true);
    assert.equal(isOptionalText("texto demasiado longo", 5), false);
});

test("isEmail e isPassword validam formatos", () => {
    assert.equal(isEmail("aluno@example.pt"), true);
    assert.equal(isEmail("aluno@"), false);
    assert.equal(isPassword("password123"), true);
    assert.equal(isPassword("123"), false);
    assert.equal(isPassword("á".repeat(40)), false);
});

test("isOneOf e parseOptionalDate validam enums e datas", () => {
    assert.equal(isOneOf("DONE", ["TODO", "DONE"]), true);
    assert.equal(isOneOf("BLOCKED", ["TODO", "DONE"]), false);
    assert.equal(parseOptionalDate(undefined).valid, true);
    assert.equal(parseOptionalDate(null).value, null);
    assert.equal(parseOptionalDate("2027-02-01T10:00:00.000Z").valid, true);
    assert.equal(parseOptionalDate("data-inválida").valid, false);
});
