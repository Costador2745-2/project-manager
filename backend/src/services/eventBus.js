const amqp = require("amqplib");

const EVENT_QUEUE = "project-manager.events";
const AMQP_URL = process.env.AMQP_URL || "amqp://guest:guest@localhost:5672";

let connection = null;
let publishChannel = null;
let consumerChannel = null;
let reconnectTimer = null;
let connecting = false;
let stopping = false;
let eventHandler = async () => {};

function scheduleReconnect()
{
    if (reconnectTimer) return;
    reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connect();
    }, 5000);
    reconnectTimer.unref?.();
}

async function connect()
{
    if (connecting || connection) return;
    connecting = true;

    try
    {
        const nextConnection = await amqp.connect(AMQP_URL);
        connection = nextConnection;
        connection.on("error", () => {});
        connection.on("close", () => {
            connection = null;
            publishChannel = null;
            consumerChannel = null;
            if (!stopping) scheduleReconnect();
        });

        publishChannel = await connection.createConfirmChannel();
        consumerChannel = await connection.createChannel();
        await publishChannel.assertQueue(EVENT_QUEUE, { durable: true });
        await consumerChannel.assertQueue(EVENT_QUEUE, { durable: true });
        await consumerChannel.prefetch(10);
        await consumerChannel.consume(EVENT_QUEUE, async (message) => {
            if (!message) return;
            try
            {
                const event = JSON.parse(message.content.toString("utf8"));
                await eventHandler(event);
                consumerChannel.ack(message);
            }
            catch (error)
            {
                console.error("Falha ao processar evento assíncrono:", error.message);
                // Mensagens inválidas não são recolocadas em ciclo infinito.
                consumerChannel.nack(message, false, false);
            }
        });
        console.log(`RabbitMQ ligado; fila '${EVENT_QUEUE}' pronta.`);
    }
    catch (error)
    {
        connection = null;
        publishChannel = null;
        consumerChannel = null;
        console.warn(`RabbitMQ indisponível (${error.message}). Nova tentativa em 5 segundos.`);
        if (!stopping) scheduleReconnect();
    }
    finally
    {
        connecting = false;
    }
}

function startEventBus(handler)
{
    stopping = false;
    eventHandler = typeof handler === "function" ? handler : eventHandler;
    void connect();
}

async function publishEvent(event)
{
    if (!publishChannel) return false;
    try
    {
        publishChannel.sendToQueue(
            EVENT_QUEUE,
            Buffer.from(JSON.stringify({ ...event, emittedAt: new Date().toISOString() })),
            { persistent: true, contentType: "application/json" }
        );
        await publishChannel.waitForConfirms();
        return true;
    }
    catch (error)
    {
        console.warn("Não foi possível publicar o evento assíncrono:", error.message);
        return false;
    }
}

function isConnected()
{
    return Boolean(publishChannel && consumerChannel);
}

async function closeEventBus()
{
    stopping = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    reconnectTimer = null;
    try { await connection?.close(); } catch { /* encerramento */ }
    connection = null;
    publishChannel = null;
    consumerChannel = null;
}

module.exports = { startEventBus, publishEvent, closeEventBus, isConnected, EVENT_QUEUE };
