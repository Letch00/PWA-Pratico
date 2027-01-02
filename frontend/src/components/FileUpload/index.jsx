import { useState } from "react";

// upload com FormData (Aula 3): envia o ficheiro e devolve o URL guardado
export default function FileUpload({ label, accept = "image/png,image/jpeg,image/webp", onUpload }) {
  const [status, setStatus] = useState("");

  const uploadFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    setStatus("A enviar...");

    fetch("/api/upload", { method: "POST", credentials: "include", body: formData })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        onUpload(data.url, file.name);
        setStatus("Ficheiro enviado. Falta guardar.");
      })
      .catch((error) => setStatus(error.message || "Não foi possível enviar."));
  };

  return (
    <label className="d-block mb-3">
      <span className="d-block">{label}</span>
      <input type="file" accept={accept} onChange={uploadFile} className="form-control" />
      <small>{status}</small>
    </label>
  );
}
