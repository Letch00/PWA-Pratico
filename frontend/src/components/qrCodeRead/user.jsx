import React, { useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import styles from "./styles.module.scss";

function QrcodeReadUser({ setDataLogin }) {
  const [data, setData] = useState("No result");

  return (
    <div className={styles.QrcodeReader}>
      <Scanner
        onScan={(results) => {
          const result = results[0];
          const newResult = result.rawValue.split("&&");
          const payload = {
            name: newResult[0],
            password: newResult[1],
            isQrCode: true,
          };
          setData(payload);
          setDataLogin(payload);
        }}
        onError={(error) => console.log(error?.message)}
        constraints={{
          facingMode: "user",
        }}
        scanDelay={300}
      />
      <p>{data.name}</p>
    </div>
  );
}

export default QrcodeReadUser;