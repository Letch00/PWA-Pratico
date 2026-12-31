import React, { useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { useNavigate } from "react-router-dom";

function QrcodeReadPoint() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const handleScan = (results) => {
    if (!results?.[0]) return;

    const raw = results[0].rawValue?.trim();
    if (!raw) return;

    try {
      if (raw.startsWith("http")) {
        const url = new URL(raw);
        const id = url.pathname.split("/pointsOfInterest/")[1]?.split("/")[0];

        if (id) {
          navigate(`/pointsOfInterest/${id}`);
          return;
        }
      }

      if (/^[a-f\d]{24}$/i.test(raw)) {
        navigate(`/pointsOfInterest/${raw}`);
        return;
      }

      setError("QR inválido. Não reconheci um ponto de interesse.");
    } catch {
      setError("Não foi possível ler o QR.");
    }
  };

  return (
    <div>
      <Scanner
        onScan={handleScan}
        onError={(err) => console.log(err?.message)}
        constraints={{ facingMode: "environment" }}
        scanDelay={300}
      />
      {error && <p style={{ color: "red", marginTop: 8 }}>{error}</p>}
    </div>
  );
}

export default QrcodeReadPoint;