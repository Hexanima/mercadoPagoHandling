import { useEffect, useState } from "react";
import styles from "./App.module.scss";
import { MercadoPagoConfig } from "mercadopago";

async function testToken(token: string): Promise<boolean> {
  const result = await fetch("http://localhost:3000/test-token", {
    method: "POST",
    body: JSON.stringify({
      token,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });
  return result.ok;
}
async function prepareOrder(
  token: string
): Promise<{ init_point: string } | Error> {
  const result = await fetch("http://localhost:3000/prepare-order", {
    method: "POST",
    body: JSON.stringify({
      token,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });
  return result.ok
    ? await result.json()
    : new Error("Failed preparing of order");
}

function App() {
  const [mpAccessToken, setMpAccessToken] = useState<string>("");
  const [mpConfig, setMpConfig] = useState<null | MercadoPagoConfig>(null);
  const [isTokenLoading, setIsTokenLoading] = useState<boolean>(false);

  const [errors, setErrors] = useState<string[]>([]);

  const handleMpAccessTokenChange = async () => {
    setIsTokenLoading(true);

    const cleanToken = mpAccessToken.trim();

    if (cleanToken.length > 0) {
      const newConfig: MercadoPagoConfig = new MercadoPagoConfig({
        accessToken: mpAccessToken,
      });

      const isOk = await testToken(newConfig.accessToken);

      if (isOk) {
        setMpConfig(newConfig);
        cleanErrors();
      } else {
        addErrors("Hubo un error de configuración de token");
      }
    } else {
      setMpConfig(null);
    }

    setIsTokenLoading(false);
  };

  useEffect(() => {
    console.log(mpConfig);
  }, [mpConfig]);

  function addErrors(...errorsProp: string[]) {
    setErrors([...errors, ...errorsProp]);
  }

  function cleanErrors() {
    setErrors([]);
  }

  return (
    <div className={styles.container}>
      <div className={styles.errorHandling}>
        <ul
          className={errors.length === 0 ? styles.noErrors : styles.isErrored}
        >
          {errors.length > 0
            ? errors.map((error) => <li key={`Error.${error}`}>{error}</li>)
            : "¡Todo bien!"}
        </ul>
      </div>
      <div className={styles.tokenInput}>
        <p className={styles.title}>Ingrese su AccessToken</p>
        <div className={styles.field}>
          <input
            type="text"
            value={mpAccessToken}
            onChange={(e) => setMpAccessToken(e.target.value)}
          />
          <button onClick={handleMpAccessTokenChange} disabled={isTokenLoading}>
            {isTokenLoading ? "Probando..." : "Cargar"}
          </button>
        </div>
      </div>
      {mpConfig ? (
        <div className={styles.methodOptions}>
          <PushPreferenceOption
            mpConfig={mpConfig}
            handleAddErrors={addErrors}
            handleClearErrors={cleanErrors}
          />
          <QROption
            mpConfig={mpConfig}
            handleAddErrors={addErrors}
            handleClearErrors={cleanErrors}
          />
        </div>
      ) : null}
    </div>
  );
}

interface OptionProps {
  mpConfig: MercadoPagoConfig;
  handleAddErrors: (...errors: string[]) => void;
  handleClearErrors: (...errors: string[]) => void;
}
function PushPreferenceOption({
  mpConfig,
  handleAddErrors,
  handleClearErrors,
}: OptionProps) {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  async function handlePrepareQR() {
    setIsLoading(true);
    const result = await prepareOrder(mpConfig.accessToken);

    if (result instanceof Error) {
      handleAddErrors("Hubo un error al crear el pago");
    } else {
      const link = document.createElement("a");
      link.href = result.init_point;
      link.target = "_blank";
      link.click();
      handleClearErrors();
    }
    setIsLoading(false);
  }
  return (
    <div className={styles.option}>
      <p>Opcion 1: Generar pago</p>
      <button onClick={handlePrepareQR} disabled={isLoading}>
        {isLoading ? "Cargando" : "Crear pago"}
      </button>
    </div>
  );
}
function QROption({ mpConfig }: OptionProps) {
  return <div className={styles.option}>Opcion 2: {mpConfig.accessToken}</div>;
}

export default App;
