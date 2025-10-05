import { db } from "../config/db.js";

export async function buscarVAU(uf) {

  const [rows] = await db.query(

    "select * from vau where uf = ? ORDER BY mes_ano desc LIMIT 1",
    [uf]

  );
  return rows
}