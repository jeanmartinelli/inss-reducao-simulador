import pool from "../config/db.js";

export const salvarLead = async (req, res) => {
  try {
    const { nome, telefone, economiaPercentual, inssPadrao, inssReduzido, origem, dataEnvio } = req.body;

    const sql = `
      INSERT INTO leads (nome, telefone, economia_percentual, inss_padrao, inss_reduzido, origem, data_envio)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [nome, telefone, economiaPercentual, inssPadrao, inssReduzido, origem, dataEnvio];

    await pool.query(sql, values);

    console.log("💾 Lead salvo no banco:", nome, telefone);
    res.status(201).json({ success: true, message: "Lead salvo com sucesso!" });
  } catch (error) {
    console.error("❌ Erro ao salvar lead:", error);
    res.status(500).json({ success: false, error: "Erro ao salvar lead" });
  }
};
