export default function Message({ type, text }) {
  if (!text) {
    return null;
  }

  return (
    <p
      className={`message ${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      {text}
    </p>
  );
}
