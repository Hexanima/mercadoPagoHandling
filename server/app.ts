import express from "express";
import cors from "cors";

import {
  MercadoPagoConfig,
  PaymentMethod,
  Preference,
  /*  MerchantOrder, */
} from "mercadopago";

const app = express();

app.use(
  cors({
    origin: "*",
  })
);

app.use(express.json());

app.post("/test-token", async (req, res) => {
  const { token } = req.body;

  if (!token || typeof token !== "string") return res.sendStatus(400);

  const mpConfig: MercadoPagoConfig = new MercadoPagoConfig({
    accessToken: token,
  });

  const paymentMethodService = new PaymentMethod(mpConfig);

  try {
    await paymentMethodService.get();
    console.log("Token test result: Everything OK!");

    /* const pointSystem = new MerchantOrder(mpConfig);
    const test = await pointSystem.create({
      body: {
        notification_url: "http://localhost:3000",
      },
    });
    console.log(test); */
  } catch (error) {
    console.error("Token test error:", error);
    return res.sendStatus(400);
  }

  res.sendStatus(200);
});

// PREPARAR CAJA
app.post("/prepare-order", async (req, res) => {
  const { token } = req.body;

  if (!token || typeof token !== "string") return res.sendStatus(400);

  try {
    const mpConfig: MercadoPagoConfig = new MercadoPagoConfig({
      accessToken: token,
    });
    const preferenceSystem = new Preference(mpConfig);
    const preference = await preferenceSystem.create({
      body: {
        notification_url: "https://www.google.com",
        items: [
          {
            id: "a-a-a-a-a",
            quantity: 1,
            title: "producto",
            unit_price: 1,
          },
        ],
      },
    });
    return res.status(200).json({ init_point: preference.init_point });
  } catch (error) {
    console.error("Token test error:", error);
    return res.sendStatus(400);
  }
});

app.listen(3000, () => {
  console.log("Server ready!");
});
